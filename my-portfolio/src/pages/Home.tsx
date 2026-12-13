import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, useInView } from 'framer-motion';
import Reveal from '../components/Reveal';
import { education, openSource, profile } from '../content';
import { sendMessage, useContent } from '../lib/content';
import { supabase } from '../lib/supabase';

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.4, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{n}</span>;
}

// Lets a card's radial highlight follow the pointer (CSS reads --mx and --my).
function spot(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

function Hero() {
  const { projects } = useContent();
  const stats = [
    { n: 52, l: 'merged pull requests on TrustFlow' },
    { n: projects.length, l: 'projects built' },
    { n: 3, l: 'merged PRs in Odysseus' },
    { n: 2, l: 'internships at Orange Business' },
  ];
  return (
    <section className="hero" aria-label="Introduction">
      <div className="hero-copy">
        <p className="tag">{profile.title} · New Cairo, Egypt</p>
        <h1 className="hero-h">
          Building <em>AI and backend</em> products, end to end.
        </h1>
        <p className="hero-sub">{profile.summary}</p>
        <div className="actions">
          <a className="btn btn--primary" href="#work">View projects</a>
          <a className="btn btn--secondary" href={profile.resume}>Download CV</a>
        </div>
      </div>
      <aside className="stats-wrap" aria-label="At a glance">
        <ul className="stats">
          {stats.map((s) => (
            <li key={s.l} onPointerMove={spot}>
              <strong><CountUp to={s.n} /></strong>
              <span>{s.l}</span>
            </li>
          ))}
        </ul>
        <p className="stats-foot">Ain Shams University, BSc Computer Science, 2027</p>
      </aside>
    </section>
  );
}

function Ticker() {
  const { skills } = useContent();
  const items = skills.flatMap((g) => g.items);
  const row = items.map((t) => <span key={t}>{t}</span>);
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{row}{row}</div>
    </div>
  );
}

function Works() {
  const { projects } = useContent();
  return (
    <section id="work" className="section">
      <div className="section-head">
        <p className="eyebrow">01</p>
        <h2 className="h2">Projects</h2>
        <p className="lead">Things I built, from hackathon entries to apps I still maintain.</p>
      </div>
      <ul className="cards">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Reveal delay={(i % 2) * 0.05}>
              <Link className="card" to={`/work/${p.slug}`} onPointerMove={spot}>
                <span
                  className="card-art"
                  aria-hidden="true"
                  style={{ '--a': `${25 + i * 53}deg`, '--x': `${15 + ((i * 29) % 70)}%` } as React.CSSProperties}
                >
                  <span className="card-art-t">{p.title}</span>
                </span>
                <span className="card-top">
                  <span className="mono">{p.year}</span>
                  <span className="card-arrow" aria-hidden="true">→</span>
                </span>
                <h3 className="card-title">{p.title}</h3>
                <p className="card-sum">{p.summary}</p>
                <ul className="chips">
                  {p.stack.map((s) => (
                    <li key={s} className="chip">{s}</li>
                  ))}
                </ul>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Experience() {
  const { experience } = useContent();
  return (
    <section id="experience" className="section">
      <div className="section-head">
        <p className="eyebrow">02</p>
        <h2 className="h2">Experience</h2>
      </div>
      <ol className="timeline">
        {experience.map((x) => (
          <li key={x.org + x.period}>
            <Reveal className="tl-row">
              <span className="mono tl-when">{x.period}</span>
              <div>
                <h3 className="tl-org">{x.href ? <a className="link" href={x.href}>{x.org}</a> : x.org}</h3>
                <p className="tl-role">{x.role}{x.place ? `, ${x.place}` : ''}</p>
                <p className="tl-pt">{x.points.join(' ')}</p>
              </div>
            </Reveal>
          </li>
        ))}
        <li>
          <Reveal className="tl-row">
            <span className="mono tl-when">{education.period}</span>
            <div>
              <h3 className="tl-org">{education.school}</h3>
              <p className="tl-role">{education.degree}</p>
              <p className="tl-pt">{education.achievement}</p>
            </div>
          </Reveal>
        </li>
      </ol>
    </section>
  );
}

function OpenSource() {
  return (
    <section className="section">
      <div className="section-head">
        <p className="eyebrow">03</p>
        <h2 className="h2">Open source</h2>
        <p className="lead">
          <a className="link" href={openSource.href}>{openSource.project}</a>, {openSource.period}. {openSource.note}
        </p>
      </div>
      <Reveal>
        <ul className="prs">
          {openSource.prs.map((pr) => (
            <li key={pr.n}>
              <span className="mono pr-n">#{pr.n}</span>
              <span>{pr.what}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function Stack() {
  const { skills } = useContent();
  return (
    <section id="stack" className="section">
      <div className="section-head">
        <p className="eyebrow">04</p>
        <h2 className="h2">Stack</h2>
      </div>
      <div className="stack-grid">
        {skills.map((g, i) => (
          <Reveal key={g.label} delay={(i % 2) * 0.05}>
            <div className="panel">
              <h3 className="panel-h">{g.label}</h3>
              <ul className="chips">
                {g.items.map((s) => (
                  <li key={s} className="chip">{s}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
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
    <section id="contact" className="section">
      <div className="contact">
        <div>
          <p className="eyebrow">05</p>
          <h2 className="h2">Contact</h2>
          <p className="lead">Email is the quickest way to reach me.</p>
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
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Works />
      <Experience />
      <OpenSource />
      <Stack />
      <Contact />
    </>
  );
}
