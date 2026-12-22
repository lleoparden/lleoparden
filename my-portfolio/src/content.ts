// Source of truth when Supabase is not connected; the admin dashboard overrides it per key.
export type Link = { label: string; href: string };
export type Project = {
  slug: string;
  title: string;
  year: string;
  status: string;
  stack: string[];
  summary: string;
  bullets: string[];
  links: Link[];
};
export type Experience = { org: string; role: string; period: string; place: string; points: string[]; href: string };
export type SkillGroup = { label: string; items: string[] };
export type SiteContent = { projects: Project[]; experience: Experience[]; skills: SkillGroup[] };

// Real captures of the live sites and the Naqsh demo video, plus drawn illustrations where
// there is nothing public to capture. Keyed by slug so admin-edited content keeps its image.
export const projectImages: Record<string, { src: string; real: boolean }> = {
  naqsh: { src: '/projects/naqsh.jpg', real: true },
  vectr: { src: '/projects/vectr.png', real: true },
  charon: { src: '/projects/charon.webp', real: true },
  waqi: { src: '/projects/waqi.svg', real: false },
  trustflow: { src: '/projects/trustflow.svg', real: false },
  'sonic-gui': { src: '/projects/sonic-gui.svg', real: false },
  'local-rag': { src: '/projects/local-rag.svg', real: false },
};

export const profile = {
  name: 'Mostafa Eid',
  title: 'Full-Stack Developer',
  tagline: 'Full-stack developer building AI and backend products from Cairo.',
  email: 'most.eid.31@gmail.com',
  github: 'https://github.com/lleoparden',
  linkedin: 'https://www.linkedin.com/in/mostafa-eid06',
  resume: '/resume.pdf',
  summary:
    'Final-year Computer Science student at Ain Shams University. I build React and TypeScript interfaces, Python APIs and AI applications, with hands-on work in real-time systems, local RAG and open source.',
};

export const projects: Project[] = [
  {
    slug: 'naqsh',
    title: 'Naqsh',
    year: '2026',
    status: 'Built solo for the Meta Global AI Developer Hackathon',
    stack: ['React', 'TypeScript', 'FastAPI'],
    summary:
      'Arabic-first visual localization: an image goes in, editable right-to-left Arabic layers come out.',
    bullets: [
      'End-to-end pipeline that segments image text, translates it into Arabic, removes the original lettering and re-typesets it right-to-left.',
      'Layer editor with PNG, layered SVG and ZIP exports.',
      'Per-stage latency and cost receipts, plus clearly labelled recorded-run replay for demonstrations.',
    ],
    links: [
      { label: 'Source', href: 'https://github.com/lleoparden/naqsh' },
      { label: 'Demo video', href: 'https://youtu.be/TA6mRnYT-qc' },
    ],
  },
  {
    slug: 'vectr',
    title: 'Vectr',
    year: '2026',
    status: 'In development, with releases on GitHub',
    stack: ['Electron', 'React', 'TypeScript', 'CanvasKit/Skia'],
    summary:
      'A desktop vector illustration app with layered documents, drawing tools, transforms, gradients, artboards and persistent guides.',
    bullets: [
      'Command-based undo/redo with exact inverses and gesture transactions.',
      'TrueType glyph-to-path conversion for editable text outlines.',
      'Every action is one validated command; tools are state machines.',
    ],
    links: [
      { label: 'Source', href: 'https://github.com/lleoparden/vectr' },
      { label: 'Site', href: 'https://lleoparden.github.io/vectr/' },
    ],
  },
  {
    slug: 'charon',
    title: 'Charon',
    year: '2026',
    status: 'Released, free and open source (MIT)',
    stack: ['Rust', 'GPUI', 'Windows'],
    summary:
      'A Windows app that frees up a full C: drive by moving installed programs to another drive without breaking them.',
    bullets: [
      'Moves a program folder and leaves an NTFS junction in its place, so shortcuts, updaters and uninstallers keep working. Anything moved goes back with one click.',
      'Every move copies first, compares each file byte for byte, and only then deletes the original. A journal finishes or undoes a move that a crash cut off.',
      'Also covers what else fills a drive: a disk analyzer, duplicate finder, junk cleanup, a full uninstaller, startup control, app updates through winget and disk health.',
      'Ships with an installer and updates itself from GitHub releases, checking each download against its SHA-256.',
    ],
    links: [
      { label: 'Site', href: 'https://lleoparden.github.io/charon/' },
      { label: 'Download', href: 'https://github.com/lleoparden/charon/releases/latest' },
      { label: 'Source', href: 'https://github.com/lleoparden/charon' },
    ],
  },
  {
    slug: 'waqi',
    title: 'WAQI',
    year: '2026-27',
    status: 'In progress: graduation project at Ain Shams University, team of six',
    stack: ['React Native', 'Supabase', 'FastAPI', 'Docker', 'PyTorch', 'XGBoost'],
    summary:
      'A unified scam prevention app for Egypt. It checks every channel scammers use (calls, messages, links, QR codes and payment screenshots) and gives one clear verdict, explained in plain language.',
    bullets: [
      'Built for people paid informally through InstaPay, Vodafone Cash or Orange Cash, like small sellers, delivery workers and freelancers, who need to know a payment is real before handing anything over.',
      'Separate engines collect evidence: an Egyptian Arabic and Arabizi message model, a Docker sandbox that opens links and QR destinations safely, forensics for faked payment screenshots, and scam-number reputation for calls.',
      'An XGBoost classifier makes the final call and SHAP shows which evidence drove it. An LLM only puts that decision into one plain sentence; it never decides.',
      'A shared correlation store connects the channels, so a number reported on a scam call is flagged the moment it texts on WhatsApp.',
      'My part is the overall architecture, the backend and API layer, and how the engines talk to each other. I also built WAQI-QR, the QR awareness campaign with scan tracking, scam simulation and an admin dashboard.',
    ],
    links: [
      { label: 'Project site', href: 'https://waqi-app.github.io/waqi-website/' },
      { label: 'GitHub organization', href: 'https://github.com/waqi-app' },
      { label: 'QR campaign', href: 'https://waqi-app.github.io/WAQI-QR/' },
    ],
  },
  {
    slug: 'trustflow',
    title: 'TrustFlow',
    year: 'Ongoing',
    status: 'Live product, co-owned',
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase/PostgreSQL'],
    summary:
      'A cross-platform task and pipeline management product with real-time updates and company-scoped permissions. I co-own it and build it end to end.',
    bullets: [
      '52 merged pull requests across task workflows, portfolio screens, navigation, filters, file-hub views and role/team registries.',
      'Reusable selection controls and shared list layouts.',
      'Hold-to-confirm safeguards for destructive actions; fixes for task-selection overlap and profile-loading failures.',
    ],
    links: [{ label: 'Live', href: 'https://portal.trustedgellc.com' }],
  },
  {
    slug: 'sonic-gui',
    title: 'SONiC-GUI',
    year: '2025',
    status: 'Delivered',
    stack: ['React', 'FastAPI', 'Redis', 'WebSockets', 'Docker'],
    summary: 'An AI-assisted network management interface for SONiC switches.',
    bullets: [
      'Real-time monitoring and VLAN/port CRUD over Redis and WebSockets.',
      'SSH and JWT authentication, plus a Gemini chatbot.',
      'Docker and GitHub Actions for delivery.',
    ],
    links: [{ label: 'Backend source', href: 'https://github.com/omaaartamer/SONiC-GUI-Backend' }],
  },
  {
    slug: 'local-rag',
    title: 'Local RAG System',
    year: '2026',
    status: 'NLP final project, complete',
    stack: ['FastAPI', 'ChromaDB', 'Ollama', 'sentence-transformers', 'Docker'],
    summary: 'A containerized document question-answering system that runs entirely on local models.',
    bullets: [
      'PDF and DOCX ingestion, chunking, embeddings and retrieval.',
      'Answers generated by a local LLM through Ollama behind a FastAPI query API.',
    ],
    links: [{ label: 'Source', href: 'https://github.com/lleoparden/RAG-NLP-project' }],
  },
];

export const experience: Experience[] = [
  {
    org: 'TrustFlow',
    role: 'Co-owner and Full-Stack Developer',
    period: 'Ongoing',
    place: 'Product',
    href: 'https://portal.trustedgellc.com',
    points: ['52 merged pull requests on a cross-platform task and pipeline product.'],
  },
  {
    org: 'Orange Business',
    role: 'Software Development Intern',
    period: 'Jul to Oct 2025, Jul to Aug 2026',
    place: 'Network Software Factory, Cairo',
    href: '',
    points: ['Network-oriented software across two internship stints.'],
  },
  {
    org: 'EFG Holding (EFG Hermes)',
    role: 'IT Job Shadowing',
    period: 'Aug 2024',
    place: 'Cairo',
    href: '',
    points: ['Fintech and investment-banking operations; technical Q&A with industry professionals.'],
  },
];

export const skills: SkillGroup[] = [
  { label: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'Java', 'Kotlin', 'C/C++', 'C#'] },
  { label: 'Frontend', items: ['React', 'React Native', 'Expo', 'HTML/CSS', 'Tailwind CSS', 'Vite', 'Electron'] },
  { label: 'Backend and data', items: ['FastAPI', 'REST APIs', 'WebSockets', 'JWT', 'Supabase/PostgreSQL', 'Firebase', 'Redis'] },
  { label: 'AI and tooling', items: ['RAG', 'ChromaDB', 'Ollama', 'sentence-transformers', 'LangChain', 'Docker', 'Git', 'GitHub Actions'] },
];

export const openSource = {
  project: 'Odysseus',
  href: 'https://github.com/odysseus-dev/odysseus',
  period: 'Jun 2026',
  prs: [
    { n: 1175, what: 'Last-message recall in the chat composer' },
    { n: 3495, what: 'Duplicate fullscreen-snap fix' },
    { n: 4662, what: 'Protection from session deletion while renaming' },
  ],
  note: 'Three merged JavaScript pull requests, with composer regression tests.',
};

export const education = {
  school: 'Ain Shams University',
  degree: 'BSc Computer Science, Faculty of Computer and Information Sciences',
  period: '2023 to 2027 (expected)',
  achievement: 'Ranked 68th in the ECPC (Egyptian Collegiate Programming Contest) qualification round.',
};

export const fallback: SiteContent = { projects, experience, skills };
