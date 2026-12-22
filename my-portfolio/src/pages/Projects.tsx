import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PageHead from '../components/PageHead';
import ProjectCard from '../components/ProjectCard';
import { useContent } from '../lib/content';
import { rank } from '../lib/search';

// Filters live in the URL (?q=rag&tech=React,Python), so any filtered view can be shared or bookmarked.
export default function Projects() {
  const { projects } = useContent();
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const techs = (sp.get('tech') ?? '').split(',').filter(Boolean);
  const search = useRef<HTMLInputElement>(null);

  const set = (next: { q?: string; tech?: string[] }) => {
    const n = new URLSearchParams(sp);
    const nq = next.q ?? q;
    const nt = next.tech ?? techs;
    if (nq) n.set('q', nq); else n.delete('q');
    if (nt.length) n.set('tech', nt.join(',')); else n.delete('tech');
    setSp(n, { replace: true });
  };

  // "/" focuses the search box from anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(t.tagName)) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allTech = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => p.stack.forEach((s) => count.set(s, (count.get(s) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [projects]);

  const shown = useMemo(
    () =>
      projects
        .map((p) => ({ p, r: rank(q, [p.title, p.stack.join(' '), p.summary, p.bullets.join(' ')]) }))
        .filter(({ p, r }) => r > 0 && techs.every((t) => p.stack.includes(t)))
        .sort((a, b) => (q ? b.r - a.r : 0))
        .map(({ p }) => p),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects, q, sp],
  );
  const dirty = q || techs.length > 0;

  return (
    <div className="page">
      <PageHead
        eyebrow="Projects"
        title="Things I built"
        lead="Search by anything I wrote about a project, and narrow by technology. Combined filters, shareable link."
      />

      <div className="finder">
        <label className="search">
          <span className="sr">Search projects</span>
          <input
            ref={search}
            type="search"
            placeholder="Search projects, for example rag or electron"
            value={q}
            onChange={(e) => set({ q: e.target.value })}
          />
          <kbd>/</kbd>
        </label>
        <div className="filters" role="group" aria-label="Filter by technology, all selected must match">
          {allTech.filter(([t], i) => i < 12 || techs.includes(t)).map(([t, n]) => {
            const on = techs.includes(t);
            return (
              <button
                key={t}
                className={`filter${on ? ' is-on' : ''}`}
                aria-pressed={on}
                onClick={() => set({ tech: on ? techs.filter((x) => x !== t) : [...techs, t] })}
              >
                {t} <span>{n}</span>
              </button>
            );
          })}
        </div>
        <p className="count" role="status">
          {shown.length} of {projects.length} projects
          {dirty && (
            <button className="clear" onClick={() => set({ q: '', tech: [] })}>
              Clear filters
            </button>
          )}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="empty">
          Nothing matches that combination. Try fewer technologies or a shorter search.
        </p>
      ) : (
        <motion.ul className="cards" layout>
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <ProjectCard p={p} i={projects.indexOf(p)} q={q} active={techs} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
