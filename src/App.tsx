import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import StickyCallBar from './components/StickyCallBar/StickyCallBar';
import LeadPopup from './components/LeadPopup/LeadPopup';
import Home from './pages/Home/Home';
import './styles/index.css';

// Home ships in the main bundle so the landing view paints immediately.
// Everything else is split out and fetched on navigation, keeping the initial
// download small — heavy media (galleries, videos) then loads on demand.
const About        = lazy(() => import('./pages/About/About'));
const Services     = lazy(() => import('./pages/Services/Services'));
const Projects     = lazy(() => import('./pages/Projects/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail/ProjectDetail'));
const Contact      = lazy(() => import('./pages/Contact/Contact'));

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

function AppContent() {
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

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
