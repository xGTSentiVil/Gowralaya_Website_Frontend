import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, Suspense } from 'react';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import StickyCallBar from './components/StickyCallBar/StickyCallBar';
import LeadPopup from './components/LeadPopup/LeadPopup';
import Home from './pages/Home/Home';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import { About, Services, Projects, ProjectDetail, Contact, Updates } from './routes';
import './styles/index.css';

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
            <Route path="/updates" element={<Updates />} />
            <Route path="/updates/:projectId" element={<Updates />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <StickyCallBar />
      <LeadPopup />
    </>
  );
}
