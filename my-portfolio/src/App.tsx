import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { Cursor, Preloader } from './fx/kit';
import { Scramble } from './fx/more';
import './fx/fx.css';
import About from './pages/About';
import Contact from './pages/Contact';
import Experience from './pages/Experience';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Work from './pages/Work';
import CommandPalette from './components/CommandPalette';
import { profile } from './content';
import { track } from './lib/content';
import { useTitle } from './lib/title';

// The admin pulls in Astryx and its CSS; keep it out of the public bundle.
const Admin = lazy(() => import('./admin/Admin'));

function Scroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!pathname.startsWith('/admin')) track(pathname);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

const links = [
  ['/projects', 'Projects'],
  ['/experience', 'Experience'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
] as const;

function Layout() {
  const { pathname } = useLocation();
  const [signal, setSignal] = useState(0);
  return (
    <div className="site">
      <Progress />
      <header className="nav">
        <div className="nav-in">
          <Link to="/" className="nav-mark">{profile.name}</Link>
          <nav aria-label="Primary">
            <ul>
              {links.map(([to, label]) => (
                <li key={to}>
                  <NavLink to={to} className={({ isActive }) => (isActive || (to === '/projects' && pathname.startsWith('/work')) ? 'is-active' : '')}>
                    <Scramble text={label} />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <button className="kbd" onClick={() => setSignal((s) => s + 1)}>
            <span>Search</span> <kbd>Ctrl K</kbd>
          </button>
        </div>
      </header>
      <motion.div
        key={`curtain${pathname}`}
        className="curtain"
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
      />
      <motion.main
        key={pathname}
        className={pathname === '/' ? 'main--full' : undefined}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <Outlet />
      </motion.main>
      <footer className="footer">
        <span>{profile.name}, New Cairo, Egypt</span>
        <span>Built with React, TypeScript and Vite.</span>
      </footer>
      <CommandPalette openSignal={signal} />
      <Cursor />
      <Preloader />
    </div>
  );
}

function NotFound() {
  useTitle('Page not found');
  return (
    <section className="notfound">
      <h1 className="h2">Page not found</h1>
      <p className="lead">
        That page is not here. <Link className="link" to="/">Back to the front page</Link>.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Scroll />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <Admin />
            </Suspense>
          }
        />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/work/:slug" element={<Work />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  );
}
