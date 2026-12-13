import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import SplitText from '../bits/SplitText';
import Magnet from '../bits/Magnet';
import Marquee from '../components/Marquee';
import Reveal from '../components/Reveal';
import { education, openSource, profile } from '../content';
import { sendMessage, useContent } from '../lib/content';
import { supabase } from '../lib/supabase';

const Hero3D = lazy(() => import('../components/Hero3D'));

const WORDS = ['AI products', 'backends', 'interfaces', 'real-time systems', 'open source'];
const PALETTE = ['#c8ff2e', '#ff4d2e', '#f1eee7', '#8fd3ff', '#ffd23e', '#c9b8ff'];

function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function CairoClock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="num">{t || '--:--:--'}</span>;
}

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="rot" aria-live="off">
      <AnimatePresence mode="wait">
        <motion.span
          key={WORDS[i]}
          initial={{ y: '110%', rotate: 4 }}
          animate={{ y: '0%', rotate: 0 }}
          exit={{ y: '-110%', rotate: -4 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Hero() {
  const [first, ...rest] = profile.name.split(' ');
  const [gl] = useState(webgl);
  return (
    <section className="hero" aria-label="Introduction">
      <div className="hero-glow" aria-hidden="true" />
      {gl && (
        <div className="hero-canvas" aria-hidden="true">
          <Suspense fallback={null}>
            <Hero3D />
          </Suspense>
        </div>
      )}
      <div className="hero-top">
        <span>{profile.title}</span>
        <span>
          New Cairo <CairoClock />
        </span>
      </div>
      <h1 className="hero-name" aria-label={profile.name}>
        <SplitText tag="span" text={first} className="l1" splitType="chars" effect="rise" trigger="load" delay={40} duration={1} textAlign="left" />
        <SplitText tag="span" text={rest.join(' ')} className="l2" splitType="chars" effect="rise" trigger="load" delay={40} duration={1} textAlign="left" />
      </h1>
      <div className="hero-foot">
        <p className="hero-lead">
          Full-stack developer building <RotatingWord />
          from Cairo.
        </p>
        <div className="actions">
          <Magnet padding={60} magnetStrength={4}>
            <a className="btn btn--primary" href="#work">See the work</a>
          </Magnet>
          <Magnet padding={60} magnetStrength={4}>
            <a className="btn btn--ghost" href={profile.resume}>Download CV</a>
          </Magnet>
        </div>
        <span className="scroll-cue" aria-hidden="true">
          <i /> scroll
        </span>
      </div>
    </section>
  );
}

function Works() {
  const { projects } = useContent();
  const [hover, setHover] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26 });
  const sy = useSpring(y, { stiffness: 220, damping: 26 });
  const p = hover === null ? null : projects[hover];

  return (
    <section id="work" className="section">
      <Reveal>
        <p className="kicker">01 / Selected work</p>
        <h2 className="h2">Things I built</h2>
      </Reveal>
      <ol
        className="works"
        onPointerMove={(e) => {
          x.set(e.clientX + 28);
          y.set(e.clientY - 150);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {projects.map((pr, i) => (
          <li key={pr.slug}>
            <Link className="work-row" to={`/work/${pr.slug}`} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              <span className="work-n num">{String(i + 1).padStart(2, '0')}</span>
              <span className="work-title">{pr.title}</span>
              <span className="work-meta">
                <span>{pr.stack.slice(0, 3).join(' / ')}</span>
                <span className="num">{pr.year}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <AnimatePresence>
        {p && hover !== null && (
          <motion.div
            className="preview"
            aria-hidden="true"
            style={{ x: sx, y: sy, background: PALETTE[hover % PALETTE.length] }}
            initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: -4 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 4 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="preview-n">{String(hover + 1).padStart(2, '0')}</span>
            <span className="preview-status">{p.status}</span>
            <span className="preview-stack">
              {p.stack.map((s) => (
                <b key={s}>{s}</b>
              ))}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Experience() {
  const { experience } = useContent();
  const cards = [
    ...experience.map((x) => ({
      period: x.period,
      org: x.org,
      href: x.href,
      role: x.role,
      place: x.place,
      points: x.points,
    })),
    {
      period: education.period,
      org: education.school,
      href: '',
      role: education.degree,
      place: '',
      points: [education.achievement],
    },
  ];
  const bg = ['#c8ff2e', '#f1eee7', '#ff4d2e', '#16161a', '#8fd3ff', '#ffd23e'];
  return (
    <section id="experience" className="section">
      <Reveal>
        <p className="kicker">02 / Experience</p>
        <h2 className="h2">Where I worked</h2>
      </Reveal>
      <div className="xp">
        {cards.map((c, i) => {
          const dark = bg[i % bg.length] === '#16161a';
          return (
            <article
              key={c.org + c.period}
              className={`xp-card${dark ? ' is-dark' : ''}`}
              style={{ background: bg[i % bg.length], top: `calc(5.5rem + ${i} * 1.1rem)` }}
            >
              <div className="xp-top">
                <span className="num">{c.period}</span>
                <span>{c.place}</span>
              </div>
              <h3 className="xp-org">{c.href ? <a href={c.href}>{c.org}</a> : c.org}</h3>
              <p className="xp-role">{c.role}</p>
              <p className="xp-pt">{c.points.join(' ')}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function OpenSource() {
  return (
    <section className="oss">
      <Marquee className="marquee--line" items={['Open source', 'Merged PRs', openSource.project, 'Open source', 'Merged PRs', openSource.project]} />
      <div className="oss-in">
        <Reveal>
          <p className="kicker kicker--ink">03 / Open source</p>
          <h2 className="h2">
            <a href={openSource.href}>{openSource.project}</a>
          </h2>
          <p className="oss-note">
            {openSource.period}. {openSource.note}
          </p>
        </Reveal>
        <ul className="prs">
          {openSource.prs.map((pr, i) => (
            <Reveal key={pr.n} delay={i * 0.08}>
              <li>
                <span className="pr-n num">#{pr.n}</span>
                <span className="pr-t">{pr.what}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Stack() {
  const { skills } = useContent();
  return (
    <section id="stack" className="section">
      <Reveal>
        <p className="kicker">04 / Stack</p>
        <h2 className="h2">What I use</h2>
      </Reveal>
      <div className="stack-grid">
        {skills.map((g, gi) => (
          <Reveal key={g.label} delay={gi * 0.06}>
            <h3 className="stack-h">{g.label}</h3>
            <ul className="chips">
              {g.items.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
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
    <section id="contact" className="section contact">
      <Reveal>
        <p className="kicker">05 / Contact</p>
        <h2 className="h2 h2--xl">Let&apos;s talk</h2>
      </Reveal>
      <a className="mail" href={`mailto:${profile.email}`}>
        <span>{profile.email}</span>
        <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
          <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </a>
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
  const { skills } = useContent();
  const ticker = [profile.title, ...skills.flatMap((g) => g.items).slice(0, 10)];
  return (
    <>
      <Hero />
      <Marquee items={ticker} />
      <Works />
      <Experience />
      <OpenSource />
      <Stack />
      <Contact />
    </>
  );
}
