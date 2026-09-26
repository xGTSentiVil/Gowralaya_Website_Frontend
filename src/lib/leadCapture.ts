// ─────────────────────────────────────────────────────────────────────────────
// Lead-popup suppression rules — the single place these live, so the popup can
// never quietly become more aggressive than intended.
//
// The guarantees, in plain terms:
//   • at most ONE popup per browsing session, from any trigger;
//   • dismissing it silences it for 7 days;
//   • once someone submits ANY enquiry form, they never see it again.
//
// All storage access is wrapped — Safari private mode and blocked-cookie setups
// throw on localStorage, and a popup must never break the page.
// ─────────────────────────────────────────────────────────────────────────────

const KEY_SUBMITTED = 'sg.lead.submitted';
const KEY_DISMISSED = 'sg.lead.popupDismissedAt';
const KEY_SHOWN = 'sg.lead.popupShown';

/** How long a dismissal silences the popup. */
export const DISMISS_COOLDOWN_DAYS = 7;

/** Minimum time on site before the popup is even eligible. */
export const MIN_DWELL_MS = 20_000;

/** Scroll depth (0–1) that counts as engagement on touch devices. */
export const SCROLL_TRIGGER_RATIO = 0.6;

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — degrade to "show once this session" */
  }
}

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

/** Called on any successful lead submission, from anywhere on the site. */
export function markLeadSubmitted(): void {
  writeLocal(KEY_SUBMITTED, String(Date.now()));
}

export function hasSubmittedLead(): boolean {
  return readLocal(KEY_SUBMITTED) != null;
}

export function markDismissed(): void {
  writeLocal(KEY_DISMISSED, String(Date.now()));
}

function isWithinCooldown(): boolean {
  const raw = readLocal(KEY_DISMISSED);
  if (!raw) return false;
  const at = Number(raw);
  if (!Number.isFinite(at)) return false;
  return Date.now() - at < DISMISS_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
}

export function markShownThisSession(): void {
  writeSession(KEY_SHOWN, '1');
}

export function wasShownThisSession(): boolean {
  return readSession(KEY_SHOWN) === '1';
}

/**
 * Whether a popup may be shown at all right now.
 * `pathname` is passed in so the Contact page — where the visitor is already
 * converting — is never interrupted.
 */
export function canShowPopup(pathname: string): boolean {
  if (hasSubmittedLead()) return false;
  if (isWithinCooldown()) return false;
  if (wasShownThisSession()) return false;
  if (pathname.startsWith('/contact')) return false;
  return true;
}

/**
 * True when something else already owns the screen — another modal, or the
 * visitor typing. Interrupting either is exactly what makes popups hated.
 */
export function isScreenBusy(): boolean {
  if (document.querySelector('.lightbox, .vmodal, .brochure-viewer')) return true;

  const el = document.activeElement;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    return true;
  }
  return false;
}
