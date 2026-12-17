'use client';
import { useState } from 'react';

export default function ApplyForm({ jobId, jobTitle }: { jobId?: string; jobTitle?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('resume') as File | null;
    if (file && file.size > 5 * 1024 * 1024) { setState('error'); setMsg('Resume must be under 5 MB.'); return; }
    setState('sending'); setMsg('');
    const res = await fetch('/api/apply', { method: 'POST', body: fd }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) { setState('done'); (window as any).dataLayer?.push({ event: 'job_application', job: jobTitle }); }
    else { setState('error'); setMsg(json.error || 'Something went wrong. Please try again.'); }
  }

  if (state === 'done') return (
    <div className="ap-done" role="status"><b>Application received.</b><p>Thanks! We read every application and reply within a week if there&rsquo;s a fit.</p></div>
  );

  return (
    <form className="ap" onSubmit={onSubmit} encType="multipart/form-data">
      <input type="hidden" name="job_id" value={jobId || ''} />
      <input type="hidden" name="job_title" value={jobTitle || 'General application'} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <div className="ap-row">
        <label><span>Full name</span><input name="name" required autoComplete="name" /></label>
        <label><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
      </div>
      <div className="ap-row">
        <label><span>Phone</span><input name="phone" type="tel" autoComplete="tel" /></label>
        <label><span>Portfolio / GitHub / LinkedIn</span><input name="portfolio" type="url" placeholder="https://" /></label>
      </div>
      <label><span>Resume (PDF, max 5 MB)</span><input name="resume" type="file" accept="application/pdf,.doc,.docx" /></label>
      <label><span>Why you? <em>optional</em></span><textarea name="message" rows={4} /></label>
      <div className="ap-foot">
        {msg && <small className="ap-err" role="alert">{msg}</small>}
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit application'}</button>
      </div>
    </form>
  );
}
