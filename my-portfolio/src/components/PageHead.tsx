import { motion } from 'framer-motion';
import { useTitle } from '../lib/title';

export default function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  useTitle(title);
  return (
    <motion.header
      className="page-head"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-h">{title}</h1>
      {lead && <p className="lead">{lead}</p>}
    </motion.header>
  );
}
