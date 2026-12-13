import PageHead from '../components/PageHead';
import Reveal from '../components/Reveal';
import { education, profile } from '../content';
import { useContent } from '../lib/content';

export default function About() {
  const { skills } = useContent();
  return (
    <div className="page">
      <PageHead eyebrow="About" title="About and stack" lead={profile.summary} />
      <section className="stack-grid">
        {skills.map((g, i) => (
          <Reveal key={g.label} delay={(i % 2) * 0.05}>
            <div className="panel">
              <h2 className="panel-h">{g.label}</h2>
              <ul className="chips">
                {g.items.map((s) => (
                  <li key={s} className="chip">{s}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </section>
      <section className="section">
        <Reveal>
          <div className="panel">
            <h2 className="panel-h">Education</h2>
            <p className="tl-org">{education.school}</p>
            <p className="tl-role">{education.degree}, {education.period}</p>
            <p className="tl-pt">{education.achievement}</p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
