import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../content';
import { useContent } from '../lib/content';
import { rank } from '../lib/search';

type Item = { group: string; label: string; hint: string; text: string; run: () => void };

// Ctrl/Cmd+K: one box to jump to a page, open a project, filter projects by a technology,
// or run an action. Matching is fuzzy and searches project summaries as well as titles.
export default function CommandPalette({ openSignal }: { openSignal: number }) {
  const nav = useNavigate();
  const { projects } = useContent();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (openSignal) setOpen(true);
  }, [openSignal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setQ('');
    setSel(0);
    requestAnimationFrame(() => input.current?.focus());
    return () => opener?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(id);
  }, [toast]);

  const all: Item[] = useMemo(() => {
    const go = (path: string) => () => nav(path);
    const ext = (href: string) => () => window.open(href, '_blank', 'noopener');
    const techs = [...new Set(projects.flatMap((p) => p.stack))];
    return [
      { group: 'Pages', label: 'Home', hint: 'Go', text: '', run: go('/') },
      { group: 'Pages', label: 'Projects', hint: 'Go', text: 'work portfolio', run: go('/projects') },
      { group: 'Pages', label: 'Experience', hint: 'Go', text: 'jobs internships timeline', run: go('/experience') },
      { group: 'Pages', label: 'About and stack', hint: 'Go', text: 'skills education', run: go('/about') },
      { group: 'Pages', label: 'Contact', hint: 'Go', text: 'email message hire', run: go('/contact') },
      ...projects.map((p) => ({
        group: 'Projects',
        label: p.title,
        hint: p.year,
        text: `${p.stack.join(' ')} ${p.summary} ${p.bullets.join(' ')}`,
        run: go(`/work/${p.slug}`),
      })),
      ...techs.map((t) => {
        const n = projects.filter((p) => p.stack.includes(t)).length;
        return {
          group: 'Filter projects by',
          label: t,
          hint: `${n} project${n === 1 ? '' : 's'}`,
          text: 'technology tech stack',
          run: go(`/projects?tech=${encodeURIComponent(t)}`),
        };
      }),
      {
        group: 'Actions',
        label: 'Copy email address',
        hint: 'Copy',
        text: 'mail contact',
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(() => setToast('Email copied'), () => setToast('Copy failed'));
        },
      },
      { group: 'Actions', label: 'Download CV', hint: 'PDF', text: 'resume', run: ext(profile.resume) },
      { group: 'Actions', label: 'Open GitHub', hint: 'Link', text: 'code repositories', run: ext(profile.github) },
      { group: 'Actions', label: 'Open LinkedIn', hint: 'Link', text: 'profile', run: ext(profile.linkedin) },
    ];
  }, [projects, nav]);

  const list = useMemo(() => {
    if (!q.trim()) return all.filter((i) => i.group !== 'Filter projects by');
    return all
      .map((i) => ({ i, r: rank(q, [i.label, i.text, i.group]) }))
      .filter((x) => x.r > 0)
      .sort((a, b) => b.r - a.r)
      .map((x) => x.i);
  }, [all, q]);

  useEffect(() => {
    listRef.current?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' });
  }, [sel, list]);

  const pick = (i?: Item) => {
    if (!i) return;
    setOpen(false);
    i.run();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="pal-back"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <motion.div
              className="pal"
              role="dialog"
              aria-modal="true"
              aria-label="Jump to"
              initial={{ y: -12, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
            >
              <input
                ref={input}
                className="pal-input"
                placeholder="Search pages, projects, technologies, actions"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                  if (e.key === 'Enter') pick(list[sel]);
                  if (e.key === 'Tab') e.preventDefault(); // arrows move; Tab must not reach the page behind
                }}
              />
              <ul className="pal-list" ref={listRef}>
                {list.length === 0 && <li className="pal-empty">Nothing matches &ldquo;{q}&rdquo;.</li>}
                {list.map((it, n) => (
                  <li key={it.group + it.label}>
                    {(n === 0 || list[n - 1].group !== it.group) && <p className="pal-group">{it.group}</p>}
                    <button className={n === sel ? 'is-on' : ''} onMouseEnter={() => setSel(n)} onClick={() => pick(it)}>
                      <span>{it.label}</span>
                      <span className="mono">{it.hint}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="pal-foot">
                <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
                <span><kbd>Enter</kbd> open</span>
                <span><kbd>Esc</kbd> close</span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
