import PageHead from '../components/PageHead';
import Reveal from '../components/Reveal';
import { education, openSource } from '../content';
import { useContent } from '../lib/content';

export default function Experience() {
  const { experience } = useContent();
  return (
    <div className="page">
      <PageHead eyebrow="Experience" title="Where I have worked" lead="Product work, internships and open source." />
      <ol className="timeline">
        {experience.map((x) => (
          <li key={x.org + x.period}>
            <Reveal className="tl-row">
              <span className="mono tl-when">{x.period}</span>
              <div>
                <h2 className="tl-org">{x.href ? <a className="link" href={x.href}>{x.org}</a> : x.org}</h2>
                <p className="tl-role">{x.role}{x.place ? `, ${x.place}` : ''}</p>
                <p className="tl-pt">{x.points.join(' ')}</p>
              </div>
            </Reveal>
          </li>
        ))}
        <li>
          <Reveal className="tl-row">
            <span className="mono tl-when">{education.period}</span>
            <div>
              <h2 className="tl-org">{education.school}</h2>
              <p className="tl-role">{education.degree}</p>
              <p className="tl-pt">{education.achievement}</p>
            </div>
          </Reveal>
        </li>
      </ol>

      <section className="section">
        <div className="section-head">
          <p className="eyebrow">Open source</p>
          <h2 className="h2">{openSource.project}</h2>
          <p className="lead">
            <a className="link" href={openSource.href}>{openSource.project}</a>, {openSource.period}. {openSource.note}
          </p>
        </div>
        <Reveal>
          <ul className="prs">
            {openSource.prs.map((pr) => (
              <li key={pr.n}>
                <span className="mono pr-n">#{pr.n}</span>
                <span>{pr.what}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
