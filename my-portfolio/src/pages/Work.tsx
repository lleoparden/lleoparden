import { Link, useParams } from 'react-router-dom';
import { useContent } from '../lib/content';

export default function Work() {
  const { slug } = useParams();
  const { projects } = useContent();
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];

  if (!p) {
    return (
      <section className="container notfound">
        <h1>No such project</h1>
        <p className="lead" style={{ marginTop: 'var(--space-md)' }}>
          <Link className="link" to="/#work">See all work</Link>.
        </p>
      </section>
    );
  }
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <article className="container case">
      <Link className="crumb link" to="/#work">All work</Link>
      <h1>{p.title}</h1>
      <p className="lead">{p.summary}</p>
      <div className="case-meta" style={{ marginTop: 'var(--space-xl)' }}>
        <dl>
          <div><dt>Year</dt><dd className="num">{p.year}</dd></div>
          <div><dt>Status</dt><dd>{p.status}</dd></div>
          <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>
          <div>
            <dt>Links</dt>
            <dd>
              {p.links.map((l) => (
                <div key={l.href}><a className="link" href={l.href}>{l.label}</a></div>
              ))}
            </dd>
          </div>
        </dl>
        <ul className="case-points">
          {p.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </div>
      <nav className="case-nav" aria-label="Other projects" style={{ marginTop: 'var(--section-gap-s)' }}>
        <Link to={`/work/${prev.slug}`}><small>Previous</small><strong>{prev.title}</strong></Link>
        <Link to={`/work/${next.slug}`}><small>Next</small><strong>{next.title}</strong></Link>
      </nav>
    </article>
  );
}
