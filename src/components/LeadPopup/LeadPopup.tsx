import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import LeadForm from '../LeadForm/LeadForm';
import {
  canShowPopup,
  isScreenBusy,
  markDismissed,
  markShownThisSession,
  MIN_DWELL_MS,
  SCROLL_TRIGGER_RATIO,
} from '../../lib/leadCapture';
import { track } from '../../lib/analytics';
import './LeadPopup.css';

type Reason = 'ambient' | 'brochure';

/** Fired by the brochure links so the popup can follow a download. */
export const BROCHURE_EVENT = 'sg:brochure-downloaded';

/** Call after a brochure download starts. Never blocks the download itself. */
export function notifyBrochureDownloaded(projectName?: string): void {
  track('brochure_download', { project: projectName });
  window.dispatchEvent(new CustomEvent(BROCHURE_EVENT, { detail: { projectName } }));
}

const COPY: Record<Reason, { title: string; subtitle: string; message: string }> = {
  ambient: {
    title: 'Looking for your next home?',
    subtitle: "Leave your number and we'll call you back — no obligation.",
    message: "I'd like to know more about your projects.",
  },
  brochure: {
    title: 'Brochure on its way',
    subtitle: 'Want us to walk you through it? Leave your number for a callback.',
    message: "I've downloaded the brochure and would like to know more.",
  },
};

/**
 * Site-wide lead popup.
 *
 * Deliberately hard to trigger: at most one per session, only once the visitor
 * is either leaving (desktop exit intent) or clearly engaged (scroll depth on
 * touch), never in the first 20s, never on /contact, never over another modal
 * or while a field is focused, silenced for 7 days after a dismissal, and gone
 * for good once someone has enquired. See lib/leadCapture.ts.
 */
export default function LeadPopup() {
  const { pathname } = useLocation();
  const [reason, setReason] = useState<Reason | null>(null);
  const firedRef = useRef(false);
  const readyAtRef = useRef(Date.now() + MIN_DWELL_MS);

  const open = useCallback(
    (why: Reason, { ignoreDwell = false } = {}) => {
      if (firedRef.current) return;
      if (!ignoreDwell && Date.now() < readyAtRef.current) return;
      if (!canShowPopup(pathname)) return;
      if (isScreenBusy()) return;

      firedRef.current = true;
      markShownThisSession();
      setReason(why);
    },
    [pathname]
  );

  const close = useCallback(() => {
    markDismissed();
    setReason(null);
  }, []);

  // ── Trigger: brochure download (high intent, so dwell time doesn't apply) ──
  useEffect(() => {
    const onBrochure = () => {
      // Let the download visibly begin before anything appears on screen.
      window.setTimeout(() => open('brochure', { ignoreDwell: true }), 1200);
    };
    window.addEventListener(BROCHURE_EVENT, onBrochure);
    return () => window.removeEventListener(BROCHURE_EVENT, onBrochure);
  }, [open]);

  // ── Trigger: desktop exit intent ──
  useEffect(() => {
    const onLeave = (e: MouseEvent) => {
      // Only when the pointer exits through the top of the window.
      if (e.clientY <= 0 && !e.relatedTarget) open('ambient');
    };
    document.addEventListener('mouseout', onLeave);
    return () => document.removeEventListener('mouseout', onLeave);
  }, [open]);

  // ── Trigger: scroll depth (the touch-device equivalent of exit intent) ──
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        if (scrollable <= 0) return;
        if ((window.scrollY / scrollable) >= SCROLL_TRIGGER_RATIO) open('ambient');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  // ── Escape to dismiss, and lock the page behind the dialog ──
  useEffect(() => {
    if (!reason) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [reason, close]);

  if (!reason) return null;
  const copy = COPY[reason];

  return createPortal(
    <div className="lead-popup" onClick={close} role="dialog" aria-modal="true" aria-label={copy.title}>
      <div className="lead-popup__card" onClick={(e) => e.stopPropagation()}>
        <button className="lead-popup__close" onClick={close} aria-label="Close">
          <X size={20} />
        </button>

        {/* LeadForm already offers a "call now" link, so don't repeat the number */}
        <LeadForm
          variant="compact"
          title={copy.title}
          subtitle={copy.subtitle}
          defaultMessage={copy.message}
          id="popup-lead-form"
        />

        <button className="lead-popup__dismiss" onClick={close}>
          No thanks
        </button>
      </div>
    </div>,
    document.body
  );
}
