'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function Login() {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    setBusy(true); setErr('');
    if (mode === 'reset') {
      const { error } = await db.auth.resetPasswordForEmail(String(fd.get('email')), { redirectTo: `${location.origin}/admin/login` });
      setBusy(false); if (error) setErr(error.message); else setSent(true);
      return;
    }
    const { error } = await db.auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) });
    if (error) { setBusy(false); setErr('Wrong email or password.'); return; }
    location.href = '/admin';
  }

  const notAdmin = typeof window !== 'undefined' && new URLSearchParams(location.search).get('e') === 'not-admin';
  return (
    <div className="auth">
      <div className="card auth-card">
        <div className="ad-brand" style={{ padding: 0 }}><i style={{ color: '#fff' }}>S</i><div><b>SAHOO Ventures</b><small style={{ color: 'var(--muted)' }}>Admin dashboard</small></div></div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Reset password'}</h1>
        <p>{mode === 'login' ? 'Sign in to manage your website.' : 'We will email you a reset link.'}</p>
        {notAdmin && <div className="auth-err" style={{ marginTop: 16 }}>This account is not an admin. Add the email to the admins table.</div>}
        {sent ? <div className="flash" style={{ marginTop: 18 }}>Check your inbox for the reset link.</div> : (
          <form onSubmit={submit}>
            <label className="fld"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
            {mode === 'login' && <label className="fld"><span>Password</span><input name="password" type="password" required autoComplete="current-password" /></label>}
            {err && <div className="auth-err" role="alert">{err}</div>}
            <button className="btn red" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Send reset link'}</button>
            <button type="button" className="btn ghost" onClick={() => { setMode(mode === 'login' ? 'reset' : 'login'); setErr(''); }}>
              {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
