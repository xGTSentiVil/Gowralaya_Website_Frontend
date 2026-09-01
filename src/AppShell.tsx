import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import StickyCallBar from './components/StickyCallBar/StickyCallBar';
import LeadPopup from './components/LeadPopup/LeadPopup';
import Home from './pages/Home/Home';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import './styles/index.css';

// Home ships in the main bundle so the landing view paints immediately.
// Everything else is split out and fetched on navigation, keeping the initial
// download small — heavy media (galleries, videos) then loads on demand.
//
// These stay lazy for the browser. Both the prerenderer and main.tsx resolve the
// chunk they need before rendering (see lib/warmLazy.ts), so the static HTML
// contains the full page and hydration reuses it.
const About         = lazy(() => import('./pages/About/About'));
const Services      = lazy(() => import('./pages/Services/Services'));
const Projects      = lazy(() => import('./pages/Projects/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail/ProjectDetail'));
const Contact       = lazy(() => import('./pages/Contact/Contact'));

/**
 * The lazy route components, for callers that need to resolve a chunk before it
 * is rendered (see lib/warmLazy.ts). The prerenderer settles all of them; the
 * browser settles only the one the current URL needs.
 */
export const lazyRoutes = [About, Services, Projects, ProjectDetail, Contact];

/** The lazy component that renders `pathname`, or null when it is not lazy. */
export function lazyRouteFor(pathname: string): unknown {
  const path = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  if (path === '/about') return About;
  if (path === '/services') return Services;
  if (path === '/projects') return Projects;
  if (path === '/contact') return Contact;
  if (path.startsWith('/projects/')) return ProjectDetail;
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Keeps the header/footer in place while a route chunk downloads. */
function RouteFallback() {
  return <div style={{ minHeight: '70vh' }} aria-busy="true" />;
}

/**
 * Everything inside the router. Kept separate from App so the client can wrap
 * it in BrowserRouter and the prerenderer in StaticRouter.
 */
export default function AppShell() {
  useDocumentMeta();

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <StickyCallBar />
      <LeadPopup />
    </>
  );
}
