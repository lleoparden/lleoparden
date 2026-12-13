import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PageHead from '../components/PageHead';
import ProjectCard from '../components/ProjectCard';
import { useContent } from '../lib/content';

export default function Projects() {
  const { projects } = useContent();
  const [tag, setTag] = useState('All');
  // The six most common technologies become filters.
  const tags = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => p.stack.forEach((s) => count.set(s, (count.get(s) ?? 0) + 1)));
    return ['All', ...[...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s)];
  }, [projects]);
  const shown = projects.filter((p) => tag === 'All' || p.stack.includes(tag));

  return (
    <div className="page">
      <PageHead eyebrow="Projects" title="Things I built" lead="From hackathon entries to apps I still maintain. Filter by technology." />
      <div className="filters" role="group" aria-label="Filter by technology">
        {tags.map((t) => (
          <button key={t} className={`filter${t === tag ? ' is-on' : ''}`} aria-pressed={t === tag} onClick={() => setTag(t)}>
            {t}
          </button>
        ))}
      </div>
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
              <ProjectCard p={p} i={projects.indexOf(p)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
