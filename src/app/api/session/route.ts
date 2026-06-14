import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';

// GET /api/session - Verify the database session token
export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('ralix_session_token')?.value;

    if (!token) {
      return NextResponse.json({ authorized: false, error: 'No session token found' }, { status: 401 });
    }

    // Lookup session token in Supabase
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('token', token)
      .maybeSingle();

    if (sessionError) {
      console.error('Session database query error:', sessionError);
      return NextResponse.json({ authorized: false, error: 'Database check failed' }, { status: 500 });
    }

    if (!session) {
      return NextResponse.json({ authorized: false, error: 'Session not found' }, { status: 401 });
    }

    // Check if the session is expired
    if (new Date(session.expires_at).getTime() < Date.now()) {
      // Clean up expired session from database
      await supabase
        .from('user_sessions')
        .delete()
        .eq('token', token);

      // Delete local cookie
      cookieStore.delete('ralix_session_token');
      return NextResponse.json({ authorized: false, error: 'Session expired' }, { status: 401 });
    }

    // Check if the user has configured a password
    const { data: pwdData, error: pwdError } = await supabase
      .from('passwords')
      .select('email')
      .eq('email', session.email)
      .maybeSingle();

    if (pwdError) {
      console.error('Session check password look up error:', pwdError);
    }

    const hasPassword = !!pwdData;

    // Token is valid! Return the associated email and password setup status
    return NextResponse.json({ 
      authorized: true, 
      email: session.email, 
      hasPassword 
    }, { status: 200 });
  } catch (err: unknown) {
    console.error('Session GET Error:', err);
    return NextResponse.json({ authorized: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE /api/session - Log out and invalidate the session
export async function DELETE() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('ralix_session_token')?.value;

    if (token) {
      // Invalidate/delete the session in Supabase
      const { error: deleteError } = await supabase
        .from('user_sessions')
        .delete()
        .eq('token', token);

      if (deleteError) {
        console.error('Failed to delete session from database:', deleteError);
      }
    }

    // Clear session cookies
    cookieStore.delete('ralix_session_token');
    cookieStore.delete('ralix_session'); // clear legacy session if present

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Session DELETE Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
