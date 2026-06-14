import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { hashPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('ralix_session_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized session' }, { status: 401 });
    }

    // Lookup session token in Supabase
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('token', token)
      .maybeSingle();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    // Check if session has expired
    if (new Date(session.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Session has expired' }, { status: 401 });
    }

    const body = await req.json();
    const { password } = body;

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    // Get the user's active license key to bind to this credential
    const { data: keyData, error: keyError } = await supabase
      .from('license_keys')
      .select('key')
      .eq('activated_by', session.email)
      .eq('is_activated', true)
      .limit(1)
      .maybeSingle();

    if (keyError) {
      console.error('Error looking up active license key during password setup:', keyError);
    }

    // Hash the password securely
    const passwordHash = hashPassword(password);
    const licenseKey = keyData?.key || null;

    // Save/Upsert password credentials
    const { error: insertError } = await supabase
      .from('passwords')
      .upsert({
        email: session.email,
        password_hash: passwordHash,
        license_key: licenseKey
      }, { onConflict: 'email' });

    if (insertError) {
      console.error('Error inserting credentials into passwords table:', insertError);
      return NextResponse.json({ error: 'Failed to save password credentials' }, { status: 500 });
    }

    console.log(`[Password Config] Created/updated password for account: ${session.email}`);
    return NextResponse.json({ success: true, message: 'Account secured successfully' }, { status: 200 });
  } catch (err: unknown) {
    console.error('Password Setup Error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
