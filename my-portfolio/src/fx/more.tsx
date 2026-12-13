import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/* A slowly turning ring of text with an arrow in the middle; spins faster on hover. */
export function Badge({ text, to }: { text: string; to: string }) {
  return (
    <a className="badge" href={`#${to}`} data-cursor="Go" onClick={(e) => { e.preventDefault(); jump(to); }} aria-label="Jump to the work">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="badge-ring" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
        <text><textPath href="#badge-ring" textLength="286">{text}</textPath></text>
      </svg>
      <span aria-hidden="true">↓</span>
    </a>
  );
}

/* Fixed index of the page's sections; the current one lights up. Hidden over the hero. */
export function Rail({ items }: { items: readonly { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    items.forEach((it) => {
      const el = document.getElementById(it.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className={`rail${active === items[0].id ? ' is-hidden' : ''}`} aria-label="Sections on this page">
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={active === it.id ? 'is-on' : undefined} onClick={(e) => { e.preventDefault(); jump(it.id); }}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <em>{it.label}</em>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function BigChar({ p, at, children }: { p: MotionValue<number>; at: number; children: string }) {
  const y = useTransform(p, [at, at + 0.45], ['105%', '0%']);
  const r = useTransform(p, [at, at + 0.45], [12, 0]);
  return <motion.span style={{ y, rotate: r }}>{children}</motion.span>;
}

/* The name, full width at the very bottom, rising letter by letter as you reach it. */
export function BigName({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const chars = text.split('');
  return (
    <div ref={ref} className="bign" aria-hidden="true">
      {chars.map((c, i) => (
        <BigChar key={i} p={scrollYProgress} at={(i / chars.length) * 0.5}>{c === ' ' ? ' ' : c}</BigChar>
      ))}
    </div>
  );
}

/* Link text that scrambles and resolves on hover. Layout width stays fixed by a hidden copy. */
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz/<>_';
export function Scramble({ text }: { text: string }) {
  const [t, setT] = useState(text);
  const id = useRef(0);
  useEffect(() => () => clearInterval(id.current), []);
  const go = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let f = 0;
    clearInterval(id.current);
    id.current = window.setInterval(() => {
      f += 1;
      const done = f / 2;
      setT(text.split('').map((c, k) => (k < done ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''));
      if (done >= text.length) {
        clearInterval(id.current);
        setT(text);
      }
    }, 28);
  };
  return (
    <span className="scr" onPointerEnter={go}>
      <span className="sr-only">{text}</span>
      <span className="scr-ghost" aria-hidden="true">{text}</span>
      <span className="scr-live" aria-hidden="true">{t}</span>
    </span>
  );
}
