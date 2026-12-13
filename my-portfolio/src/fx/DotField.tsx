import { useEffect, useRef } from 'react';

/* A grid of dots that scatters away from the pointer and glows rose near it, then settles back.
   Runs only while on screen; reduced motion gets a still grid. */
export default function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GAP = 30;
    const R = 150;
    let dots: { x: number; y: number; ox: number; oy: number }[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    const p = { x: -1e4, y: -1e4 };

    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) dots.push({ x, y, ox: 0, oy: 0 });
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const dx = d.x - p.x;
        const dy = d.y - p.y;
        const dist = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - dist / R);
        const tx = dist ? (dx / dist) * k * 26 : 0;
        const ty = dist ? (dy / dist) * k * 26 : 0;
        d.ox += (tx - d.ox) * 0.14;
        d.oy += (ty - d.oy) * 0.14;
        const near = Math.min(1, Math.hypot(d.ox, d.oy) / 18);
        ctx.fillStyle = near > 0.05 ? `rgba(234, 140, 140, ${0.25 + near * 0.75})` : 'rgba(244, 239, 230, 0.12)';
        ctx.beginPath();
        ctx.arc(d.x + d.ox, d.y + d.oy, 1.2 + near * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const loop = () => {
      draw();
      if (visible) raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      p.x = e.clientX - b.left;
      p.y = e.clientY - b.top;
    };
    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !reduced;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    if (!reduced) window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}
