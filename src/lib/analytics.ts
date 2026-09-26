// ─────────────────────────────────────────────────────────────────────────────
// Enquiry tracking.
//
// Provider-agnostic: pushes GA4-style events into window.dataLayer and calls
// window.gtag when present; does nothing otherwise. No IDs live in this file.
//
// Google Ads conversions
//   Configured entirely in .env (see the comments there). With
//   VITE_GOOGLE_ADS_ID set, the build puts Google's tag in the <head> of every
//   page (vite.config.ts), and the events below also report a conversion to
//   the matching Google Ads action:
//
//     whatsapp_click → VITE_GOOGLE_ADS_WHATSAPP_LABEL
//     call_click     → VITE_GOOGLE_ADS_CALL_LABEL
//     lead_submit    → VITE_GOOGLE_ADS_FORM_LABEL   (optional)
//
//   Leave the ID empty and nothing loads or fires.
//
// Events emitted:
//   call_click        any tel: link clicked            (source, project)
//   whatsapp_click    any WhatsApp link clicked        (source, project)
//   brochure_view     brochure opened in the viewer    (project, pages)
//   brochure_download brochure link pressed            (project)
//   lead_submit       enquiry form submitted           (source, project)
// ─────────────────────────────────────────────────────────────────────────────

type EventName = 'call_click' | 'whatsapp_click' | 'brochure_view' | 'brochure_download' | 'lead_submit';

interface EventParams {
  /** Where on the site the action happened, e.g. 'nav-call-btn', 'sticky-whatsapp'. */
  source?: string;
  /** Project id when the action relates to a specific project. */
  project?: string;
  [key: string]: unknown;
}

interface TrackingWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

const ADS_ID = (import.meta.env.VITE_GOOGLE_ADS_ID ?? '').trim();

const CONVERSION_LABELS: Partial<Record<EventName, string>> = {
  whatsapp_click: (import.meta.env.VITE_GOOGLE_ADS_WHATSAPP_LABEL ?? '').trim(),
  call_click: (import.meta.env.VITE_GOOGLE_ADS_CALL_LABEL ?? '').trim(),
  lead_submit: (import.meta.env.VITE_GOOGLE_ADS_FORM_LABEL ?? '').trim(),
};

export function track(event: EventName, params: EventParams = {}): void {
  if (typeof window === 'undefined') return;

  const w = window as TrackingWindow;

  try {
    if (typeof w.gtag === 'function') {
      // gtag() queues into dataLayer itself; pushing there too would double-count.
      w.gtag('event', event, params);

      const label = CONVERSION_LABELS[event];
      if (ADS_ID && label) {
        w.gtag('event', 'conversion', { send_to: `${ADS_ID}/${label}` });
      }
    } else if (Array.isArray(w.dataLayer)) {
      // Google Tag Manager without gtag: a plain data-layer event.
      w.dataLayer.push({ event, ...params });
    }
  } catch {
    // Tracking must never break an enquiry.
  }
}

// ── Every call and WhatsApp link, site-wide ─────────────────────────────────
//
// One listener instead of an onClick on each button: the header, footer,
// sticky bar, forms, project pages and anything added later are all covered
// automatically, so no lead can slip through an untracked link.

function classify(href: string): 'call_click' | 'whatsapp_click' | null {
  if (/^tel:/i.test(href)) return 'call_click';
  if (/^whatsapp:/i.test(href)) return 'whatsapp_click';
  try {
    const host = new URL(href, window.location.href).hostname.replace(/^www\./, '');
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com') return 'whatsapp_click';
  } catch {
    /* not a URL */
  }
  return null;
}

/** The project the visitor is looking at, if any (/projects/<id> or /updates/<id>). */
function currentProject(): string | undefined {
  return window.location.pathname.match(/^\/(?:projects|updates)\/([^/]+)/)?.[1];
}

let installed = false;

export function installContactTracking(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;

  document.addEventListener(
    'click',
    (e) => {
      const link = (e.target as Element | null)?.closest?.('a[href]');
      if (!link) return;
      const event = classify(link.getAttribute('href') ?? '');
      if (!event) return;

      const source = link.id || link.closest('[id]')?.id || 'link';
      track(event, { source, project: currentProject() });
    },
    // Capture phase: runs even if a component stops the click from bubbling.
    { capture: true }
  );
}
