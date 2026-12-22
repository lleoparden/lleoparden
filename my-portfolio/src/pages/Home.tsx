import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import Shader from '../fx/Shader';
import { Count, Magnetic, Roles, Velocity } from '../fx/kit';
import { intro, useMedia } from '../fx/intro';
import Terminal from '../fx/Terminal';
import DotField from '../fx/DotField';
import { Badge, BigName, Rail } from '../fx/more';
import { spot } from '../lib/spot';
import { profile, projectImages } from '../content';
import { useContent } from '../lib/content';
import { useTitle } from '../lib/title';

const EASE = [0.7, 0, 0.2, 1] as const;
const cairo = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date());

function Clock() {
  const [t, setT] = useState(cairo);
  useEffect(() => {
    const id = setInterval(() => setT(cairo()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{t} in Cairo</span>;
}

function Letters({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={`line ${className ?? ''}`} aria-hidden="true">
      {text.split('').map((c, i) => (
        <motion.span
          key={i}
          className="ch"
          initial={{ y: '105%', rotate: 8 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ delay: delay + i * 0.045, duration: 0.9, ease: EASE }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const [d] = useState(() => (intro.pending ? 1.9 : 0.3));
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  // Letters near the pointer swell along the font's weight axis.
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const chars = [...name.current!.querySelectorAll<HTMLElement>('.ch')];
    let px = -9999;
    let py = -9999;
    let raf = 0;
    const apply = () => {
      raf = 0;
      for (const el of chars) {
        const r = el.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2)) / 460);
        el.style.fontVariationSettings = `'wght' ${Math.round(300 + 500 * k * k)}`;
        el.classList.toggle('is-hot', k > 0.55);
      }
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  const fadeIn = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: d + 0.5 + i * 0.08, duration: 0.7, ease: [0.2, 0.7, 0.2, 1] as const },
  });

  return (
    <section ref={ref} id="intro" className="hx" aria-label="Introduction">
      <div className="hx-bg"><Shader className="hx-gl" /></div>
      <motion.div className="hx-in" style={{ y, opacity: fade, scale }}>
        <motion.div className="hx-meta" {...fadeIn(0)}>
          <span>{profile.title}</span>
          <span>New Cairo, Egypt</span>
          <Clock />
        </motion.div>

        <h1 ref={name} className="hx-name" aria-label={profile.name}>
          <Letters text="Mostafa" delay={d} />
          <Letters text="Eid" delay={d + 0.25} className="line--end" />
        </h1>

        <div className="hx-foot">
          <motion.div className="hx-copy" {...fadeIn(1)}>
            <p className="hx-role">
              <span className="hx-slash">/</span>
              <Roles items={['AI and backend products', 'React and TypeScript', 'Python and FastAPI', 'Local RAG systems', 'Open source, merged']} />
            </p>
            <p className="hx-sub">{profile.tagline}</p>
          </motion.div>
          <motion.div className="hx-actions" {...fadeIn(2)}>
            <Magnetic><Link className="btn btn--primary btn--xl" to="/projects" data-cursor="Go">View projects</Link></Magnetic>
            <Magnetic><a className="btn btn--secondary btn--xl" href={profile.resume} data-cursor="PDF">Download CV</a></Magnetic>
          </motion.div>
        </div>
      </motion.div>
      <motion.div className="hx-badge" {...fadeIn(3)}>
        <Badge text="scroll to see the work · scroll to see the work · " to="work" />
      </motion.div>
      <motion.div className="hx-cue" aria-hidden="true" {...fadeIn(4)}>
        <span>Scroll</span><i />
      </motion.div>
    </section>
  );
}

function Stack() {
  const { skills } = useContent();
  const items = skills.flatMap((g) => g.items);
  return (
    <Velocity speed={2.4}>
      {items.map((t, i) => (
        <span key={t} className={i % 2 ? 'velo-o' : undefined}>{t}<b>✦</b></span>
      ))}
    </Velocity>
  );
}

const STATEMENT =
  'I build products end to end. React and TypeScript in front, Python and FastAPI behind it, and AI where it earns its place: local RAG, real-time systems and open source. I co-own TrustFlow, where 52 of my pull requests are merged, and I am finishing Computer Science at Ain Shams University.';

function Word({ p, at, children }: { p: MotionValue<number>; at: [number, number]; children: string }) {
  const o = useTransform(p, at, [0.12, 1]);
  const yy = useTransform(p, at, [6, 0]);
  return <motion.span className="w" style={{ opacity: o, y: yy }}>{children}</motion.span>;
}

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });
  const words = STATEMENT.split(' ');
  return (
    <section className="st wrap" aria-label="About me">
      <p className="kicker">About</p>
      <p ref={ref} className="st-p">
        <span className="sr-only">{STATEMENT}</span>
        <span aria-hidden="true">
          {words.map((w, i) => (
            <Word key={i} p={scrollYProgress} at={[i / words.length, (i + 1) / words.length]}>{w}</Word>
          ))}
        </span>
      </p>
    </section>
  );
}

function Numbers() {
  const { projects } = useContent();
  const stats = [
    { n: 52, l: 'merged pull requests on TrustFlow' },
    { n: projects.length, l: 'projects on this site' },
    { n: 3, l: 'merged pull requests in Odysseus' },
    { n: 68, l: 'rank in the ECPC qualifiers', pre: '#' },
  ];
  return (
    <section className="nums wrap" aria-label="At a glance">
      {stats.map((s, i) => (
        <motion.div
          key={s.l}
          className="stat"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ delay: i * 0.08, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <strong>{s.pre}<Count to={s.n} /></strong>
          <span>{s.l}</span>
        </motion.div>
      ))}
    </section>
  );
}

function Gallery() {
  const { projects } = useContent();
  const wide = useMedia('(min-width: 900px)');
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useLayoutEffect(() => {
    if (!wide) return;
    const t = track.current!;
    const measure = () => setDist(Math.max(0, t.scrollWidth - window.innerWidth));
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    measure();
    return () => ro.disconnect();
  }, [wide, projects.length]);
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => -v * dist);

  return (
    <section
      ref={sec}
      id="work"
      className={wide ? 'gal gal--pin' : 'gal'}
      style={wide ? { height: `calc(100vh + ${dist}px)` } : undefined}
      aria-label="Selected work"
    >
      <div className="gal-sticky">
        <motion.div ref={track} className="gal-track" style={wide ? { x } : undefined}>
          <div className="gal-intro">
            <p className="kicker">Selected work</p>
            <h2 className="gal-h">Things<br />I built</h2>
            <p className="gal-note">{projects.length} projects{wide ? ', scroll to move sideways' : ''}.</p>
            <Link className="link" to="/projects">Search and filter all projects</Link>
          </div>
          {projects.map((p, i) => {
            const img = projectImages[p.slug];
            return (
              <Link
                key={p.slug}
                to={`/work/${p.slug}`}
                className="gp"
                data-cursor="View"
                onPointerMove={(e) => e.pointerType === 'mouse' && spot(e)}
                onPointerLeave={(e) => {
                  e.currentTarget.style.setProperty('--rx', '0deg');
                  e.currentTarget.style.setProperty('--ry', '0deg');
                }}
              >
                <div className="gp-top">
                  <span className="gp-n">{String(i + 1).padStart(2, '0')}</span>
                  <span>{p.year}</span>
                </div>
                <div className="gp-img">
                  {img && <img src={img.src} alt={`${p.title}${img.real ? ' screenshot' : ' illustration'}`} loading="lazy" />}
                </div>
                <h3 className="gp-t">{p.title}</h3>
                <p className="gp-s">{p.summary}</p>
                <ul className="gp-stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
              </Link>
            );
          })}
        </motion.div>
        {wide && (
          <div className="gal-bar" aria-hidden="true"><motion.i style={{ scaleX: scrollYProgress }} /></div>
        )}
      </div>
    </section>
  );
}

function Work() {
  const { experience } = useContent();
  return (
    <section id="experience" className="xp wrap" aria-label="Experience">
      <div className="xp-head">
        <p className="kicker">Experience</p>
        <h2 className="big-h">Where I have worked</h2>
      </div>
      <ul>
        {experience.map((x, i) => (
          <motion.li
            key={x.org + x.period}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ delay: i * 0.06, duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <Link to="/experience" className="xp-row" data-cursor="Open">
              <span className="xp-p">{x.period}</span>
              <span className="xp-org">{x.org}</span>
              <span className="xp-role">{x.role}</span>
              <span className="xp-go" aria-hidden="true">↗</span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function End() {
  const [copied, setCopied] = useState(false);
  return (
    <section id="contact" className="end" aria-label="Contact">
      <Velocity speed={1.6}>
        <span className="end-word">Let&rsquo;s build something<b>✦</b></span>
        <span className="end-word velo-o">Let&rsquo;s build something<b>✦</b></span>
      </Velocity>
      <div className="end-in wrap">
        <Magnetic strength={0.45}>
          <a className="blob" href={`mailto:${profile.email}`} data-cursor="Write">
            <span>Email me</span>
          </a>
        </Magnetic>
        <div className="end-side">
          <p className="end-mail">{profile.email}</p>
          <button
            className="btn btn--secondary"
            onClick={() => {
              navigator.clipboard?.writeText(profile.email).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              });
            }}
          >
            {copied ? 'Copied' : 'Copy address'}
          </button>
          <ul className="end-links">
            <li><a className="link" href={profile.github}>GitHub</a></li>
            <li><a className="link" href={profile.linkedin}>LinkedIn</a></li>
            <li><Link className="link" to="/contact">Contact form</Link></li>
          </ul>
        </div>
      </div>
      <BigName text={profile.name} />
    </section>
  );
}

function Shell() {
  return (
    <section id="terminal" className="shell wrap" aria-label="Terminal">
      <div className="shell-copy">
        <p className="kicker">Terminal</p>
        <h2 className="big-h">Ask the<br />terminal</h2>
        <p className="shell-note">
          A tiny shell over this site&rsquo;s content. Try <code>help</code>, <code>projects</code>, <code>open waqi</code> or <code>sudo hire-me</code>. Tab completes, arrow keys walk your history.
        </p>
      </div>
      <Terminal />
    </section>
  );
}

const SECTIONS = [
  { id: 'intro', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'contact', label: 'Contact' },
] as const;

export default function Home() {
  useTitle();
  return (
    <>
      <Rail items={SECTIONS} />
      <Hero />
      <Stack />
      <div id="about" className="dotzone">
        <DotField />
        <Statement />
        <Numbers />
      </div>
      <Gallery />
      <Work />
      <Shell />
      <End />
    </>
  );
}
