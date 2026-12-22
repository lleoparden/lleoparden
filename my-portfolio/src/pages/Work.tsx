import { Link, useParams } from 'react-router-dom';
import Reveal from '../components/Reveal';
import { projectImages } from '../content';
import { useContent } from '../lib/content';
import { useTitle } from '../lib/title';

export default function Work() {
  const { slug } = useParams();
  const { projects } = useContent();
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];
  useTitle(p?.title ?? 'No such project');

  if (!p) {
    return (
      <section className="notfound">
        <h1 className="h2">No such project</h1>
        <p className="lead">
          <Link className="link" to="/projects">See all projects</Link>.
        </p>
      </section>
    );
  }
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <article className="case">
      <Link className="crumb link" to="/projects">All projects</Link>
      <h1 className="case-title">{p.title}</h1>
      <p className="case-sum">{p.summary}</p>
      {projectImages[p.slug] && (
        <figure className="case-shot">
          <img src={projectImages[p.slug].src} alt={`${p.title} preview`} />
          <figcaption>
            {projectImages[p.slug].real ? 'From the live project site or its demo video.' : 'Illustration of the idea. There is no public screen to capture.'}
          </figcaption>
        </figure>
      )}
      <dl className="case-meta">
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
      <ol className="case-points">
        {p.bullets.map((b, n) => (
          <li key={b}>
            <Reveal delay={n * 0.06}>
              <span className="num">{String(n + 1).padStart(2, '0')}</span>
              <p>{b}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <nav className="case-nav" aria-label="Other projects">
        <Link to={`/work/${prev.slug}`}><small>Previous</small><strong>{prev.title}</strong></Link>
        <Link to={`/work/${next.slug}`}><small>Next</small><strong>{next.title}</strong></Link>
      </nav>
    </article>
  );
}
