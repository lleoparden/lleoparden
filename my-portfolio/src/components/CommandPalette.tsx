import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../content';
import { useContent } from '../lib/content';

type Item = { label: string; hint: string; run: () => void };

// Ctrl/Cmd+K opens a jump-to menu for every page and project.
export default function CommandPalette({ openSignal }: { openSignal: number }) {
  const nav = useNavigate();
  const { projects } = useContent();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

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
    if (open) {
      setQ('');
      setSel(0);
      requestAnimationFrame(() => input.current?.focus());
    }
  }, [open]);

  const go = (path: string) => () => nav(path);
  const ext = (href: string) => () => window.open(href, '_blank', 'noopener');
  const all: Item[] = useMemo(
    () => [
      { label: 'Home', hint: 'Page', run: go('/') },
      { label: 'Projects', hint: 'Page', run: go('/projects') },
      { label: 'Experience', hint: 'Page', run: go('/experience') },
      { label: 'About and stack', hint: 'Page', run: go('/about') },
      { label: 'Contact', hint: 'Page', run: go('/contact') },
      ...projects.map((p) => ({ label: p.title, hint: 'Project', run: go(`/work/${p.slug}`) })),
      { label: 'GitHub', hint: 'Link', run: ext(profile.github) },
      { label: 'LinkedIn', hint: 'Link', run: ext(profile.linkedin) },
      { label: 'Download CV', hint: 'Link', run: ext(profile.resume) },
      { label: 'Email me', hint: 'Link', run: () => { window.location.href = `mailto:${profile.email}`; } },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects],
  );
  const list = all.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));

  const pick = (i?: Item) => {
    if (!i) return;
    setOpen(false);
    i.run();
  };

  return (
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
              placeholder="Jump to a page or project"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                if (e.key === 'Enter') pick(list[sel]);
              }}
            />
            <ul className="pal-list">
              {list.length === 0 && <li className="pal-empty">Nothing matches.</li>}
              {list.map((it, n) => (
                <li key={it.label + it.hint}>
                  <button
                    className={n === sel ? 'is-on' : ''}
                    onMouseEnter={() => setSel(n)}
                    onClick={() => pick(it)}
                  >
                    <span>{it.label}</span>
                    <span className="mono">{it.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
