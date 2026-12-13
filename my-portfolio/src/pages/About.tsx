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
        <div className="section-head">
          <p className="eyebrow">Under the hood</p>
          <h2 className="h2">How this site works</h2>
          <p className="lead">It is a small product, built the way I build the rest.</p>
        </div>
        <ul className="under">
          {[
            ['Command palette', 'Press Ctrl K anywhere. Fuzzy search across pages, project write-ups and technologies, plus actions like copying my email.'],
            ['Filters that live in the URL', 'Search and technology filters combine, and the state is in the address, so a filtered view can be shared or bookmarked.'],
            ['Editable without a deploy', 'Projects, experience and skills are stored in Supabase and edited from a private admin dashboard I built with Astryx.'],
            ['A real contact inbox', 'Messages go through a honeypot into Postgres behind row-level security. Only my admin login can read them.'],
            ['Privacy-friendly analytics', 'Page views are counted in my own database, with no analytics scripts and no cookies.'],
          ].map(([t, d], i) => (
            <li key={t}>
              <Reveal delay={i * 0.05}>
                <div className="panel">
                  <h3 className="tl-org">{t}</h3>
                  <p className="tl-pt">{d}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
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
