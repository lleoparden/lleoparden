import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import Home from './pages/Home';
import Work from './pages/Work';
import { profile } from './content';
import { track } from './lib/content';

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

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Progress />
      <header className="nav">
        <div className="container">
          <Link to="/" className="nav-mark">{profile.name}</Link>
          <nav aria-label="Primary">
            <ul>
              <li><Link to="/#work">Work</Link></li>
              <li><Link to="/#experience">Experience</Link></li>
              <li><Link to="/#stack">Stack</Link></li>
              <li><Link to="/#contact">Contact</Link></li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="footer">
        <div className="container">
          <span>{profile.name}, New Cairo, Egypt</span>
          <span>Set in Bodoni Moda and Geist. Built with React and Vite.</span>
        </div>
      </footer>
    </>
  );
}

function NotFound() {
  return (
    <section className="container notfound">
      <h1>Page not found</h1>
      <p className="lead" style={{ marginTop: 'var(--space-md)' }}>
        That page is not here. <Link className="link" to="/">Back to the front page</Link>.
      </p>
    </section>
  );
}

export default function App() {
  return (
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
        <Route path="/" element={<Shell><Home /></Shell>} />
        <Route path="/work/:slug" element={<Shell><Work /></Shell>} />
        <Route path="*" element={<Shell><NotFound /></Shell>} />
      </Routes>
    </BrowserRouter>
  );
}
