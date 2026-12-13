import { Link } from 'react-router-dom';
import type { Project } from '../content';
import { spot } from '../lib/spot';

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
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
  );
}
