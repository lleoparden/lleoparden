import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { intro } from './intro';

const EASE = [0.7, 0, 0.2, 1] as const;

/* A dot that tracks the pointer and a ring that trails it. The ring grows on links
   and shows the label of any element with data-cursor. Mouse and pen only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);

  useEffect(() => {
    const fine = matchMedia('(pointer: fine)');
    if (!fine.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOn(true);
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = (e.target as Element | null)?.closest?.('[data-cursor], a, button, input, textarea, [role="option"]');
      const text = el?.getAttribute('data-cursor') ?? '';
      setLabel(text);
      ring.current?.classList.toggle('is-hover', !!el);
      ring.current?.classList.toggle('is-label', !!text);
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    const leave = () => ring.current?.classList.add('is-gone');
    const enter = () => ring.current?.classList.remove('is-gone');
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('pointerenter', enter);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerenter', enter);
    };
  }, []);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className="cur-ring" aria-hidden="true"><span>{label}</span></div>
      <div ref={dot} className="cur-dot" aria-hidden="true" />
    </>
  );
}

/* First visit in a session: a counter runs to 100 under the name, then the panel lifts. */
export function Preloader() {
  const [show, setShow] = useState(intro.pending);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = 'hidden';
    const c = animate(0, 100, {
      duration: 1.7,
      ease: [0.6, 0, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => {
        intro.finish();
        document.documentElement.style.overflow = '';
        setShow(false);
      },
    });
    return () => {
      c.stop();
      document.documentElement.style.overflow = '';
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pl"
          aria-hidden="true"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <div className="pl-name">
            {'Mostafa Eid'.split('').map((c, i) => (
              <motion.span
                key={i}
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.15 + i * 0.04, duration: 0.7, ease: EASE }}
              >
                {c === ' ' ? ' ' : c}
              </motion.span>
            ))}
          </div>
          <div className="pl-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
          <div className="pl-n">{String(n).padStart(3, '0')}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Pulls its child toward the pointer while hovered, springs back on leave. */
export function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  return (
    <motion.span
      ref={ref}
      className="mag"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* Cycles through phrases, scrambling each one into place. */
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz<>/{}[]=+_*#';
export function Roles({ items }: { items: string[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState(items[0]);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % items.length), 2800);
    return () => clearInterval(id);
  }, [items.length]);
  useEffect(() => {
    const target = items[i];
    if (reduce) {
      setText(target);
      return;
    }
    let f = 0;
    const id = setInterval(() => {
      f += 1;
      const done = f / 1.6;
      setText(
        target
          .split('')
          .map((c, k) => (k < done || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join(''),
      );
      if (done > target.length) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [i, items, reduce]);
  return (
    <span className="roles">
      <span className="sr-only">{items.join(', ')}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

/* A marquee that speeds up, reverses and skews with scroll velocity. */
const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};
export function Velocity({ children, speed = 3 }: { children: ReactNode; speed?: number }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false });
  const skew = useTransform(vel, [-3000, 3000], [10, -10]);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(-1);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) dir.current = 1;
    else if (f > 0) dir.current = -1;
    let move = dir.current * speed * (delta / 1000);
    move += move * Math.abs(f);
    base.set(base.get() + move);
  });
  return (
    <div className="velo" aria-hidden="true">
      <motion.div className="velo-track" style={{ x, skewX: skew }}>
        <div className="velo-row">{children}</div>
        <div className="velo-row">{children}</div>
      </motion.div>
    </div>
  );
}

/* Counts up from zero the first time it scrolls into view. */
export function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate(0, to, { duration: 1.8, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{n}</span>;
}
