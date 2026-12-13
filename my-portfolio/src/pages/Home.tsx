import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView } from 'framer-motion';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import { profile } from '../content';
import { useContent } from '../lib/content';
import { spot } from '../lib/spot';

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

const rise = (i: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: 0.1 + i * 0.07, ease: [0.2, 0.7, 0.2, 1] as const },
});

function Hero() {
  const { projects } = useContent();
  const stats = [
    { n: 52, l: 'merged pull requests on TrustFlow' },
    { n: projects.length, l: 'projects built' },
    { n: 3, l: 'merged PRs in Odysseus' },
    { n: 2, l: 'internships at Orange Business' },
  ];
  return (
    <section
      className="hero"
      aria-label="Introduction"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`);
      }}
    >
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-copy">
        <motion.p className="tag" {...rise(0)}>{profile.title} · New Cairo, Egypt</motion.p>
        <h1 className="hero-h">
          <motion.span {...rise(1)}>Building </motion.span>
          <motion.em {...rise(2)}>AI and backend</motion.em>
          <motion.span {...rise(3)}> products, end to end.</motion.span>
        </h1>
        <motion.p className="hero-sub" {...rise(4)}>{profile.summary}</motion.p>
        <motion.div className="actions" {...rise(5)}>
          <Link className="btn btn--primary" to="/projects">View projects</Link>
          <a className="btn btn--secondary" href={profile.resume}>Download CV</a>
        </motion.div>
        <motion.p className="hint" {...rise(6)}>
          Tip: press <kbd>Ctrl</kbd> <kbd>K</kbd> to search everything on this site.
        </motion.p>
      </div>
      <motion.aside className="stats-wrap" aria-label="At a glance" {...rise(3)}>
        <ul className="stats">
          {stats.map((s) => (
            <li key={s.l} onPointerMove={spot}>
              <strong><CountUp to={s.n} /></strong>
              <span>{s.l}</span>
            </li>
          ))}
        </ul>
        <p className="stats-foot">Ain Shams University, BSc Computer Science, 2027</p>
      </motion.aside>
    </section>
  );
}

function Ticker() {
  const { skills } = useContent();
  const row = skills.flatMap((g) => g.items).map((t) => <span key={t}>{t}</span>);
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{row}{row}</div>
    </div>
  );
}

export default function Home() {
  const { projects, experience } = useContent();
  return (
    <>
      <Hero />
      <Ticker />

      <section className="section">
        <div className="section-head row-head">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 className="h2">Recent projects</h2>
          </div>
          <Link className="link" to="/projects">All projects</Link>
        </div>
        <ul className="cards">
          {projects.slice(0, 4).map((p, i) => (
            <li key={p.slug}><Reveal delay={(i % 2) * 0.05}><ProjectCard p={p} i={i} /></Reveal></li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head row-head">
          <div>
            <p className="eyebrow">Experience</p>
            <h2 className="h2">Where I have worked</h2>
          </div>
          <Link className="link" to="/experience">Full timeline</Link>
        </div>
        <ul className="mini">
          {experience.slice(0, 2).map((x) => (
            <li key={x.org + x.period}>
              <Reveal>
                <div className="panel mini-card">
                  <span className="mono">{x.period}</span>
                  <h3 className="tl-org">{x.org}</h3>
                  <p className="tl-role">{x.role}</p>
                  <p className="tl-pt">{x.points.join(' ')}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <Reveal>
          <div className="cta">
            <div>
              <h2 className="h2">Have something to build?</h2>
              <p className="lead">Email is the quickest way to reach me.</p>
            </div>
            <div className="actions">
              <Link className="btn btn--primary" to="/contact">Get in touch</Link>
              <Link className="btn btn--secondary" to="/about">About and stack</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
