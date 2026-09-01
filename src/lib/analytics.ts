// ─────────────────────────────────────────────────────────────────────────────
// Enquiry tracking.
//
// No analytics provider is installed on this site yet, and inventing a
// measurement ID would silently send data nowhere. So this is a thin, provider-
// agnostic shim: it pushes a normal GA4-style event into window.dataLayer and
// calls window.gtag when they exist, and does nothing otherwise.
//
// ► To switch tracking on, add ONE snippet to index.html — Google Tag Manager
//   or the GA4 gtag.js snippet with your own measurement ID. Every event below
//   starts flowing immediately; no code here needs to change.
//
// Events emitted:
//   call_click        tel: link pressed          (source, project)
//   whatsapp_click    WhatsApp link pressed      (source, project)
//   brochure_download brochure link pressed      (project)
//   lead_submit       enquiry form submitted     (source, project)
// ─────────────────────────────────────────────────────────────────────────────

type EventName = 'call_click' | 'whatsapp_click' | 'brochure_download' | 'lead_submit';

interface EventParams {
  /** Where on the site the action happened, e.g. 'navbar', 'project_detail'. */
  source?: string;
  /** Project id when the action relates to a specific project. */
  project?: string;
  [key: string]: unknown;
}

interface TrackingWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

export function track(event: EventName, params: EventParams = {}): void {
  if (typeof window === 'undefined') return;

  const w = window as TrackingWindow;
  const payload = { event, ...params };

  try {
    if (Array.isArray(w.dataLayer)) w.dataLayer.push(payload);
    if (typeof w.gtag === 'function') w.gtag('event', event, params);
  } catch {
    // Tracking must never break an enquiry.
  }
}
