import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { hashPassword } from '@/lib/auth';
import crypto from 'crypto';

// Helper to check if a license is expired based on activation time and tier duration
function isLicenseExpired(activatedAtStr: string, duration: string): boolean {
  const activatedAt = new Date(activatedAtStr).getTime();
  const now = new Date().getTime();
  const diffDays = (now - activatedAt) / (1000 * 60 * 60 * 24);

  if (duration === '1_week') return diffDays > 7;
  if (duration === '1_month') return diffDays > 30;
  if (duration === '1_year') return diffDays > 365;
  return true; // Unknown tier is treated as expired for safety
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, licenseKey, password, rememberMe } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    // --- STEP 1: Sign Up / Register email automatically if not already registered ---
    const { error: signupError } = await supabase
      .from('users')
      .upsert({ email: cleanEmail }, { onConflict: 'email' });

    if (signupError) {
      console.error('Error checking/registering user in users table:', signupError);
      return NextResponse.json({ error: 'Database verification failed' }, { status: 500 });
    }

    // Helper to generate a session and drop the session cookie
    const createSessionAndCookie = async (userEmail: string) => {
      const sessionToken = crypto.randomUUID();
      const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || '127.0.0.1';
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 1 week in future

      const { error: sessionError } = await supabase
        .from('user_sessions')
        .insert({
          email: userEmail,
          ip_address: ipAddress,
          token: sessionToken,
          expires_at: expiresAt
        });

      if (sessionError) {
        throw new Error(`Failed to save session: ${sessionError.message}`);
      }

      const cookieStore = cookies();
      
      // Clean up old email cookie
      cookieStore.delete('ralix_session');

      // Set cookie options
      if (rememberMe) {
        cookieStore.set('ralix_session_token', sessionToken, {
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 60 * 60 * 24 * 7, // 1 week
          path: '/',
          sameSite: 'lax',
        });
      } else {
        cookieStore.set('ralix_session_token', sessionToken, {
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          sameSite: 'lax',
        });
      }
      return sessionToken;
    };

    // --- SCENARIO A: Activating/Renewing with a new License Key ---
    if (licenseKey) {
      const cleanKey = licenseKey.trim().toUpperCase();

      // Retrieve the license key details
      const { data: keyData, error: fetchError } = await supabase
        .from('license_keys')
        .select('*')
        .eq('key', cleanKey)
        .maybeSingle();

      if (fetchError) {
        console.error('Error querying Supabase license_keys:', fetchError);
        return NextResponse.json({ error: 'Database check failed' }, { status: 500 });
      }

      if (!keyData) {
        return NextResponse.json({ error: 'Invalid license key. Check your purchase receipt.' }, { status: 403 });
      }

      if (keyData.is_activated) {
        return NextResponse.json({ 
          error: keyData.activated_by === cleanEmail
            ? 'This key is already activated on your account. Log in directly using your email.'
            : 'This license key has already been activated by another user.' 
        }, { status: 403 });
      }

      // Activate and bind this key to the user's email
      const { error: updateError } = await supabase
        .from('license_keys')
        .update({
          is_activated: true,
          activated_at: new Date().toISOString(),
          activated_by: cleanEmail
        })
        .eq('key', cleanKey);

      if (updateError) {
        console.error('Error binding license key to email:', updateError);
        return NextResponse.json({ error: 'Failed to activate license key' }, { status: 500 });
      }

      console.log(`[License Key] Activated key: ${cleanKey} bound to: ${cleanEmail}`);

      // Create session in DB and drop cookie
      await createSessionAndCookie(cleanEmail);

      return NextResponse.json({ authorized: true, status: 'active', email: cleanEmail }, { status: 200 });
    }

    // --- SCENARIO B: Email-Only Verification (Auto-login / Re-verification) ---
    // Check if the user has a password set in the passwords table
    const { data: pwdData, error: pwdError } = await supabase
      .from('passwords')
      .select('password_hash')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (pwdError) {
      console.error('Error querying passwords table:', pwdError);
      return NextResponse.json({ error: 'Database verification failed' }, { status: 500 });
    }

    // If password exists, they MUST provide the correct password to continue
    if (pwdData) {
      if (!password) {
        // Return 200 with needs_password status so the UI renders the password field
        return NextResponse.json({ 
          authorized: false, 
          status: 'needs_password', 
          message: 'Please enter your password.' 
        }, { status: 200 });
      }

      // Verify the password
      const hash = hashPassword(password);
      if (hash !== pwdData.password_hash) {
        return NextResponse.json({ error: 'Incorrect password. Please try again.' }, { status: 401 });
      }
    }

    // Now check their license key status
    const { data: keys, error: keysError } = await supabase
      .from('license_keys')
      .select('*')
      .eq('activated_by', cleanEmail)
      .eq('is_activated', true);

    if (keysError) {
      console.error('Error querying Supabase license_keys by email:', keysError);
      return NextResponse.json({ error: 'Database check failed' }, { status: 500 });
    }

    if (!keys || keys.length === 0) {
      return NextResponse.json({ 
        authorized: false, 
        status: 'no_license', 
        error: 'This email does not have an active license key. Please enter a key below to activate.' 
      }, { status: 200 });
    }

    // Check if any bound license key is still valid (not expired)
    const activeKey = keys.find(k => !isLicenseExpired(k.activated_at, k.duration));

    if (!activeKey) {
      return NextResponse.json({ 
        authorized: false, 
        status: 'expired', 
        error: 'Your license key has expired. Please enter a new key to renew access.' 
      }, { status: 200 });
    }

    // Key is valid! Generate a session in DB and drop cookie
    await createSessionAndCookie(cleanEmail);

    console.log(`[Login Attempt] Email: ${cleanEmail} logged in successfully`);
    return NextResponse.json({ authorized: true, status: 'active', email: cleanEmail }, { status: 200 });
  } catch (err: unknown) {
    console.error('Login Route Error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
