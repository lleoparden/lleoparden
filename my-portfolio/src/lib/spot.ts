// Pointer-follow highlight and a small tilt; CSS reads --mx, --my, --rx and --ry.
export function spot(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  el.style.setProperty('--mx', `${x}px`);
  el.style.setProperty('--my', `${y}px`);
  el.style.setProperty('--ry', `${(x / r.width - 0.5) * 5}deg`);
  el.style.setProperty('--rx', `${-(y / r.height - 0.5) * 5}deg`);
}
