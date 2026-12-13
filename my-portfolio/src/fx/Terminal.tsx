import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { education, openSource, profile } from '../content';
import { useContent } from '../lib/content';

type Line = { k: 'in' | 'out' | 'err' | 'ok'; t: string };

const COMMANDS = ['help', 'whoami', 'projects', 'open', 'stack', 'experience', 'opensource', 'education', 'contact', 'cv', 'clear', 'sudo hire-me'];

/* A small shell over the site's own content. Everything it prints comes from content.ts. */
export default function Terminal() {
  const { projects, experience, skills } = useContent();
  const navigate = useNavigate();
  const [lines, setLines] = useState<Line[]>([{ k: 'out', t: 'mostafa@portfolio. Type help and press Enter.' }]);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const hi = useRef(-1);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const booted = useRef(false);

  useEffect(() => {
    const b = body.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [lines]);

  const print = (...l: Line[]) => setLines((s) => [...s, ...l]);
  const out = (t: string): Line => ({ k: 'out', t });

  function run(raw: string) {
    const cmd = raw.trim();
    print({ k: 'in', t: cmd });
    if (!cmd) return;
    history.current.unshift(cmd);
    hi.current = -1;
    const [head, ...rest] = cmd.toLowerCase().split(/\s+/);
    const arg = rest.join(' ');
    const find = (q: string) => projects.find((p) => p.slug === q || p.title.toLowerCase() === q);

    switch (head) {
      case 'help':
        return print(
          out('whoami            who I am'),
          out('projects          list everything I built'),
          out('open <project>    open a project page, for example open naqsh'),
          out('stack             languages and tools'),
          out('experience        where I have worked'),
          out('opensource        merged open-source pull requests'),
          out('education         where I study'),
          out('contact           how to reach me'),
          out('cv                download my CV'),
          out('clear             clear the screen'),
        );
      case 'whoami':
        return print(out(`${profile.name}. ${profile.tagline}`), out(profile.summary));
      case 'ls':
      case 'projects':
        return print(...projects.map((p) => out(`${p.slug.padEnd(12)} ${p.title}, ${p.year}`)), { k: 'ok', t: 'Try: open <name>' });
      case 'cat':
      case 'open': {
        const p = find(arg);
        if (!p) return print({ k: 'err', t: arg ? `No project called ${arg}. Type projects to list them.` : 'Usage: open <project>' });
        print(out(`${p.title}: ${p.summary}`), { k: 'ok', t: head === 'open' ? `Opening /work/${p.slug}` : p.stack.join(', ') });
        if (head === 'open') setTimeout(() => navigate(`/work/${p.slug}`), 700);
        return;
      }
      case 'stack':
        return print(...skills.map((g) => out(`${g.label.padEnd(12)} ${g.items.join(', ')}`)));
      case 'experience':
        return print(...experience.map((x) => out(`${x.period.padEnd(22)} ${x.org}, ${x.role}`)));
      case 'opensource':
        return print(out(`${openSource.project}, ${openSource.period}`), ...openSource.prs.map((p) => out(`#${p.n}  ${p.what}`)));
      case 'education':
        return print(out(education.school), out(`${education.degree}, ${education.period}`), out(education.achievement));
      case 'contact':
        return print(out(`email     ${profile.email}`), out(`github    ${profile.github}`), out(`linkedin  ${profile.linkedin}`));
      case 'cv':
        print({ k: 'ok', t: 'Opening resume.pdf' });
        window.open(profile.resume, '_blank');
        return;
      case 'clear':
        return setLines([]);
      case 'sudo':
        if (arg === 'hire-me') {
          print(out('[sudo] password for recruiter: ********'), { k: 'ok', t: 'Access granted. Opening an email to Mostafa.' });
          setTimeout(() => (window.location.href = `mailto:${profile.email}?subject=Hello%20Mostafa`), 900);
          return;
        }
        return print({ k: 'err', t: 'Nice try.' });
      case 'rm':
        return print({ k: 'err', t: 'Permission denied. This portfolio is staying.' });
      default:
        return print({ k: 'err', t: `command not found: ${head}. Type help.` });
    }
  }

  // Types "whoami" by itself the first time the terminal scrolls into view.
  const runRef = useRef(run);
  runRef.current = run;
  useEffect(() => {
    const el = body.current!;
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || booted.current) return;
        booted.current = true;
        io.disconnect();
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const word = 'whoami';
        let i = 0;
        id = window.setInterval(() => {
          i += 1;
          setValue(word.slice(0, i));
          if (i === word.length) {
            clearInterval(id);
            setTimeout(() => {
              setValue('');
              runRef.current(word);
            }, 350);
          }
        }, 90);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, []);

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      run(value);
      setValue('');
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      hi.current = Math.max(-1, Math.min(h.length - 1, hi.current + (e.key === 'ArrowUp' ? 1 : -1)));
      setValue(hi.current < 0 ? '' : h[hi.current]);
    } else if (e.key === 'Tab') {
      const v = value.toLowerCase();
      if (!v) return;
      e.preventDefault();
      const pool = v.startsWith('open ') ? projects.map((p) => `open ${p.slug}`) : COMMANDS;
      const hit = pool.find((c) => c.startsWith(v) && c !== v);
      if (hit) setValue(hit);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  return (
    <div className="term" onClick={() => input.current?.focus({ preventScroll: true })}>
      <div className="term-bar" aria-hidden="true">
        <i /><i /><i />
        <span>mostafa@portfolio: ~</span>
      </div>
      <div ref={body} className="term-body" role="log" aria-live="polite">
        {lines.map((l, i) => (
          <p key={i} className={`term-l term-${l.k}`}>
            {l.k === 'in' && <span className="term-ps">~ $ </span>}
            {l.t}
          </p>
        ))}
        <label className="term-row">
          <span className="term-ps" aria-hidden="true">~ $ </span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal command"
          />
        </label>
      </div>
    </div>
  );
}
