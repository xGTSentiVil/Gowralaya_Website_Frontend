import { useCallback, useRef, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Download } from 'lucide-react';
import type { Project } from '../../data/projects';
import { getProjectBrochurePages, getProjectBrochureUrl } from '../../data/projects';
import { notifyBrochureDownloaded } from '../LeadPopup/LeadPopup';
import BrochureViewer from './BrochureViewer';

const noSubscribe = () => () => {};

/**
 * The brochure buttons on a project page: "View Brochure" (opens the on-page
 * viewer) plus "Download PDF". Brochures without rendered pages keep the plain
 * download button.
 *
 * The viewer is open whenever the URL ends in #brochure, so:
 *   • the phone's Back button closes it instead of leaving the page, and
 *   • /projects/<id>#brochure is a link that opens the brochure directly
 *     (the project cards use it; it also works in WhatsApp messages and ads).
 */
export default function ProjectBrochure({ project }: { project: Project }) {
  const location = useLocation();
  const navigate = useNavigate();
  // The static HTML is always rendered closed; open only after hydration so the
  // first client render matches it.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  // Opened with the button (we added a history entry) vs. arrived via a link.
  const openedHere = useRef(false);

  const pdfUrl = getProjectBrochureUrl(project);
  const pages = getProjectBrochurePages(project);
  const canView = pages.length > 0;
  const isOpen = canView && hydrated && location.hash === '#brochure';

  const open = () => {
    openedHere.current = true;
    navigate({ search: location.search, hash: '#brochure' });
  };

  const close = useCallback(() => {
    if (openedHere.current) {
      openedHere.current = false;
      navigate(-1); // undo our own history entry, so Back isn't needed twice
    } else {
      navigate({ search: location.search, hash: '' }, { replace: true });
    }
  }, [navigate, location.search]);

  if (!pdfUrl) return null;

  if (!canView) {
    return (
      <a
        href={pdfUrl}
        className="project-detail__action project-detail__action--primary"
        target="_blank"
        rel="noopener noreferrer"
        id="download-brochure"
        download
        /* No preventDefault — the PDF downloads as normal; this only lets the
           popup offer a callback afterwards. */
        onClick={() => notifyBrochureDownloaded(project.name)}
      >
        <Download size={18} />
        Download Brochure
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        className="project-detail__action project-detail__action--primary"
        onClick={open}
        id="view-brochure"
      >
        <BookOpen size={18} />
        View Brochure
      </button>
      <a
        href={pdfUrl}
        className="project-detail__action"
        target="_blank"
        rel="noopener noreferrer"
        id="download-brochure"
        download
        onClick={() => notifyBrochureDownloaded(project.name)}
      >
        <Download size={18} />
        Download PDF
      </a>

      {isOpen && (
        <BrochureViewer
          projectId={project.id}
          projectName={project.name}
          pdfUrl={pdfUrl}
          pages={pages}
          onClose={close}
        />
      )}
    </>
  );
}
