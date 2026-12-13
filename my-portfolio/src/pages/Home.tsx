import { useState } from 'react';
import { Link } from 'react-router-dom';
import SplitText from '../bits/SplitText';
import Magnet from '../bits/Magnet';
import { education, openSource, profile } from '../content';
import { sendMessage, useContent } from '../lib/content';
import { supabase } from '../lib/supabase';

function Hero() {
  return (
    <section className="container hero" aria-label="Introduction">
      <div className="poster-wrap">
        <SplitText
          tag="h1"
          text={profile.name}
          className="poster"
          splitType="chars"
          effect="rise"
          trigger="load"
          delay={28}
          duration={0.9}
          textAlign="left"
        />
        <div className="guides" aria-hidden="true">
          <div className="guide-line"><span>cap height</span></div>
          <div className="guide-line"><span>x-height</span></div>
          <div className="guide-line"><span>baseline</span></div>
        </div>
      </div>
      <div className="hero-foot">
        <p className="lead">{profile.tagline}</p>
        <div className="actions">
          <Magnet padding={50} magnetStrength={5}>
            <a className="btn btn--primary" href="#work">See the work</a>
          </Magnet>
          <Magnet padding={50} magnetStrength={5}>
            <a className="btn btn--secondary" href={profile.resume}>Download CV</a>
          </Magnet>
        </div>
      </div>
    </section>
  );
}

function Contact() {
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
    <section id="contact" className="container section">
      <h2>Say hello</h2>
      <p style={{ margin: 'var(--space-md) 0 var(--space-lg)' }} className="lead">
        Based in New Cairo, Egypt. Email is the quickest way to reach me.
      </p>
      <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
      <div className="contact-grid">
        <ul className="links">
          <li><a className="link" href={profile.github}>GitHub</a></li>
          <li><a className="link" href={profile.linkedin}>LinkedIn</a></li>
          <li><a className="link" href={profile.resume}>CV as PDF</a></li>
        </ul>
        {supabase && (
          <form className="form" onSubmit={submit}>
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
    </section>
  );
}

export default function Home() {
  const { projects, experience, skills } = useContent();
  return (
    <>
      <Hero />

      <section id="work" className="container section">
        <div className="section-head">
          <h2>Selected work</h2>
          <p className="lead">{profile.summary}</p>
        </div>
        <ol className="index">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Link className="row" to={`/work/${p.slug}`}>
                <span className="row-n num">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className="row-title">{p.title}</span>
                  <span className="row-status">{p.status}</span>
                </span>
                <span className="row-stack">{p.stack.slice(0, 3).join(', ')}</span>
                <span className="row-year num">{p.year}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section id="experience" className="container section">
        <div className="section-head"><h2>Experience</h2></div>
        <table className="xp">
          <tbody>
            {experience.map((x) => (
              <tr key={x.org}>
                <th scope="row" className="num">{x.period}</th>
                <td>
                  <span className="org">{x.href ? <a className="link" href={x.href}>{x.org}</a> : x.org}</span>
                  <span className="role">{x.role}</span>
                </td>
                <td className="pt">{x.points.join(' ')}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="num">{education.period}</th>
              <td>
                <span className="org">{education.school}</span>
                <span className="role">{education.degree}</span>
              </td>
              <td className="pt">{education.achievement}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="band">
        <div className="container section">
          <div className="section-head">
            <h2>Open source</h2>
            <p className="lead">
              <a className="link" href={openSource.href}>{openSource.project}</a>, {openSource.period}. {openSource.note}
            </p>
          </div>
          <ul className="prs">
            {openSource.prs.map((pr) => (
              <li key={pr.n}>
                <span className="pr-n num">#{pr.n}</span>
                <span className="pr-t">{pr.what}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="stack" className="container section">
        <div className="section-head"><h2>Stack</h2></div>
        <div className="stack-grid">
          {skills.map((g) => (
            <div className="stack-cell" key={g.label}>
              <h3>{g.label}</h3>
              <ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <Contact />
    </>
  );
}
