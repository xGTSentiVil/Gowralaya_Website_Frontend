// ─────────────────────────────────────────────────────────────────────────────
// Visitors who arrived from a Google Ads click.
//
// Google Ads adds a click id (gclid, or gbraid/wbraid on iOS) to the landing
// URL. We remember that for the rest of the visit (sessionStorage only, cleared
// when the tab closes, nothing personal) so the WhatsApp message can say the
// enquiry came from the ad:
//
//   "Hi, I saw your Kamakotiagam ad. Interested in 2BHK/3BHK"
//
// A WhatsApp chat can't be tied back to an ad click any other way, so this is
// how the team can tell ad leads apart from everyone else.
// ─────────────────────────────────────────────────────────────────────────────

import { getProjectById } from '../data/projects';

const KEY = 'sg_ad_visit';
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid'];
const PAID_MEDIUMS = ['cpc', 'ppc', 'paid', 'paidsearch'];

/** Call once at startup, before the first render. */
export function recordAdVisit(): void {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromAd =
      CLICK_IDS.some((k) => params.has(k)) ||
      PAID_MEDIUMS.includes((params.get('utm_medium') ?? '').toLowerCase());
    // First landing page of the visit wins: that's the ad's page.
    if (fromAd && !sessionStorage.getItem(KEY)) {
      sessionStorage.setItem(KEY, window.location.pathname);
    }
  } catch {
    /* storage blocked (private mode etc.): just no ad wording */
  }
}

/** The ad's landing path this visit, or null. A plain string, so it's a stable snapshot. */
export function adLandingPath(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function projectOn(path: string | null) {
  const id = path?.match(/^\/(?:projects|updates)\/([^/]+)/)?.[1];
  return id ? getProjectById(id) : undefined;
}

/**
 * The WhatsApp opening message. Ad visitors get one that names the ad's
 * project (the page they're on, else the one the ad landed on); everyone else
 * gets `fallback`, unchanged.
 */
export function whatsappMessage(pathname: string, adLanding: string | null, fallback: string): string {
  if (!adLanding) return fallback;

  const project = projectOn(pathname) ?? projectOn(adLanding);
  if (!project) return 'Hi, I saw your ad. Please share details.';

  // ['2 BHK', '3 BHK'] → '2BHK/3BHK'
  const configs = project.configurations?.map((c) => c.replace(/\s+/g, '')).join('/');
  return configs
    ? `Hi, I saw your ${project.name} ad. Interested in ${configs}`
    : `Hi, I saw your ${project.name} ad. Please share details.`;
}
