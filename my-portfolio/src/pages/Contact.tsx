import { useState } from 'react';
import PageHead from '../components/PageHead';
import { profile } from '../content';
import { sendMessage } from '../lib/content';
import { supabase } from '../lib/supabase';

export default function Contact() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('website')) return; // honeypot
    setState('sending');
    const ok = await sendMessage({
      name: String(f.get('name')).slice(0, 120),
      email: String(f.get('email')).slice(0, 200),
      body: String(f.get('body')).slice(0, 4000),
    });
    setState(ok ? 'sent' : 'error');
    if (ok) form.reset();
  }
  return (
    <div className="page">
      <PageHead eyebrow="Contact" title="Get in touch" lead="Email is the quickest way to reach me." />
      <div className="contact">
        <div>
          <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <ul className="links">
            <li><a className="link" href={profile.github}>GitHub</a></li>
            <li><a className="link" href={profile.linkedin}>LinkedIn</a></li>
            <li><a className="link" href={profile.resume}>CV as PDF</a></li>
          </ul>
        </div>
        {supabase && (
          <form className="form panel" onSubmit={submit}>
            <label className="field">Name<input name="name" required maxLength={120} autoComplete="name" /></label>
            <label className="field">Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
            <label className="field">Message<textarea name="body" required maxLength={4000} /></label>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="actions">
              <button className="btn btn--primary" disabled={state === 'sending'}>Send message</button>
              <span className="form-note" role="status">
                {state === 'sent' && 'Sent. I will reply by email.'}
                {state === 'error' && 'That did not send. Email me directly instead.'}
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
