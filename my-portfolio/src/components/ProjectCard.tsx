import { Link } from 'react-router-dom';
import { projectImages, type Project } from '../content';
import { spot } from '../lib/spot';
import { queryWords } from '../lib/search';

// Wraps search hits in <mark>.
function Marked({ text, q }: { text: string; q: string }) {
  const words = queryWords(q).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'));
  return (
    <>
      {parts.map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s))}
    </>
  );
}

export default function ProjectCard({ p, i, q = '', active = [] }: { p: Project; i: number; q?: string; active?: string[] }) {
  return (
    <Link className="card" to={`/work/${p.slug}`} onPointerMove={spot}>
      <span
        className="card-art"
        aria-hidden="true"
        style={{ '--a': `${25 + i * 53}deg`, '--x': `${15 + ((i * 29) % 70)}%` } as React.CSSProperties}
      >
        {projectImages[p.slug] ? (
          <img src={projectImages[p.slug].src} alt="" loading="lazy" />
        ) : (
          <span className="card-art-t">{p.title}</span>
        )}
      </span>
      <span className="card-top">
        <span className="mono">{p.year}</span>
        <span className="card-arrow" aria-hidden="true">→</span>
      </span>
      <h2 className="card-title"><Marked text={p.title} q={q} /></h2>
      <p className="card-sum"><Marked text={p.summary} q={q} /></p>
      <ul className="chips">
        {p.stack.map((s) => (
          <li key={s} className={`chip${active.includes(s) ? ' chip--on' : ''}`}>{s}</li>
        ))}
      </ul>
    </Link>
  );
}
