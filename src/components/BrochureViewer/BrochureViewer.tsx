import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, Phone, MessageCircle } from 'lucide-react';
import { company } from '../../data/company';
import type { BrochurePage } from '../../data/projects';
import { useWhatsappLink } from '../../hooks/useWhatsappLink';
import { notifyBrochureDownloaded } from '../LeadPopup/LeadPopup';
import { track } from '../../lib/analytics';
import './BrochureViewer.css';

interface BrochureViewerProps {
  projectId: string;
  projectName: string;
  pdfUrl: string;
  pages: BrochurePage[];
  onClose: () => void;
}

/**
 * The brochure, readable on the page: one image per PDF page (rendered by
 * `npm run brochure-pages`), scrolling like a document. Page one shows almost
 * immediately instead of after a multi-megabyte PDF download, and Call /
 * WhatsApp stay on screen the whole time — the point of the brochure is the
 * conversation after it. The PDF is still one tap away.
 *
 * Portalled to <body> so an ancestor transform (ScrollReveal) can't become the
 * containing block for this fixed overlay.
 */
export default function BrochureViewer({ projectId, projectName, pdfUrl, pages, onClose }: BrochureViewerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const whatsappUrl = useWhatsappLink(`Hi, I was looking at the ${projectName} brochure. Please share more details.`);

  useEffect(() => {
    track('brochure_view', { project: projectId, pages: pages.length });
  }, [projectId, pages.length]);

  // Esc closes; the page underneath doesn't scroll; focus starts on Close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // "Page 3 of 7": the page at the top of the view. (On a phone two or three
  // landscape pages are visible at once, so "most visible" would be ambiguous.)
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const figures = root.querySelectorAll<HTMLElement>('[data-page]');
      // The last page can't scroll up to the top; at the very end, it's the one being read.
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) {
        setCurrent(figures.length);
        return;
      }
      const top = root.getBoundingClientRect().top;
      for (const fig of figures) {
        const rect = fig.getBoundingClientRect();
        // The first page whose lower 70% is still in view is the one being read.
        if (rect.bottom - rect.height * 0.3 > top) {
          setCurrent(Number(fig.dataset.page));
          return;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      root.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pages.length]);

  return createPortal(
    <div className="brochure-viewer" role="dialog" aria-modal="true" aria-label={`${projectName} brochure`}>
      <header className="brochure-viewer__bar">
        <div className="brochure-viewer__title">
          <strong>{projectName}</strong>
          <span aria-live="polite">
            Brochure · page {current} of {pages.length}
          </span>
        </div>
        <a
          href={pdfUrl}
          className="brochure-viewer__download"
          target="_blank"
          rel="noopener noreferrer"
          download
          onClick={() => notifyBrochureDownloaded(projectName)}
        >
          <Download size={16} />
          <span>Download PDF</span>
        </a>
        <button ref={closeRef} type="button" className="brochure-viewer__close" onClick={onClose} aria-label="Close brochure">
          <X size={22} />
        </button>
      </header>

      <div className="brochure-viewer__scroll" ref={scrollRef}>
        <div className="brochure-viewer__pages">
          {pages.map((page, i) => (
            <figure key={page.src} className="brochure-viewer__page" data-page={i + 1}>
              <img
                src={page.src}
                width={page.w}
                height={page.h}
                // The first two load straight away; the rest as they scroll near.
                loading={i < 2 ? 'eager' : 'lazy'}
                decoding="async"
                alt={`${projectName} brochure, page ${i + 1} of ${pages.length}`}
              />
            </figure>
          ))}
          <p className="brochure-viewer__end">
            Questions about {projectName}? Call or WhatsApp us — we reply quickly.
          </p>
        </div>
      </div>

      <footer className="brochure-viewer__cta">
        <a href={`tel:${company.phone}`} className="brochure-viewer__btn brochure-viewer__btn--call" id="brochure-call">
          <Phone size={18} />
          Call now
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="brochure-viewer__btn brochure-viewer__btn--wa"
          id="brochure-whatsapp"
        >
          <MessageCircle size={18} />
          WhatsApp
        </a>
      </footer>
    </div>,
    document.body
  );
}
