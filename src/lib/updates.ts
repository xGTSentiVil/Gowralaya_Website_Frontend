// ─────────────────────────────────────────────────────────────────────────────
// Site updates: the construction timeline posted from the admin portal.
//
// Posts live in the backend (not in this repo), so they reach the page two ways:
//
//   1. Baked in at build time. scripts/prerender.mjs fetches them, renders them
//      into the static HTML (what Google and link previews read), and embeds the
//      same data as JSON so the browser's first render matches exactly.
//   2. Refreshed in the browser after load, so a post made since the last build
//      shows up within about half a minute without waiting for a rebuild.
// ─────────────────────────────────────────────────────────────────────────────

import { API_BASE_URL } from '../data/company';

export type UpdateMedia =
  | { kind: 'image'; url: string; thumb: string; w: number; h: number }
  | { kind: 'video'; url: string; poster: string; w: number; h: number; durationSec: number }
  | { kind: 'youtube'; id: string };

export interface SiteUpdate {
  id: string;
  /** A project id from data/projects.ts, or null for a company-wide post. */
  projectId: string | null;
  caption: string;
  /** YYYY-MM-DD */
  date: string;
  media: UpdateMedia[];
}

export interface UpdatesPage {
  updates: SiteUpdate[];
  nextCursor: string | null;
}

/** Feed keys: every post, one project's posts, or the company-wide ones. */
export const ALL = 'all';
export const GENERAL = 'general';

/** What the build embeds in a page. */
export interface BakedUpdates {
  /** The feeds this page renders, keyed by feed key. */
  feeds: Record<string, UpdatesPage>;
  /** Feed keys (project ids, and GENERAL) that have at least one post: the filter chips. */
  withPosts: string[];
}

export const UPDATES_SCRIPT_ID = '__SG_UPDATES__';

export async function fetchUpdates(
  key: string,
  opts: { before?: string | null; limit?: number; signal?: AbortSignal } = {}
): Promise<UpdatesPage> {
  const params = new URLSearchParams({ limit: String(opts.limit ?? 20) });
  if (key !== ALL) params.set('project', key);
  if (opts.before) params.set('before', opts.before);

  const res = await fetch(`${API_BASE_URL}/api/updates?${params}`, { signal: opts.signal });
  if (!res.ok) throw new Error(`Updates request failed: HTTP ${res.status}`);
  const data = (await res.json()) as UpdatesPage;
  return { updates: Array.isArray(data.updates) ? data.updates : [], nextCursor: data.nextCursor ?? null };
}

/** Browser only: the data the build embedded in this page, if any. */
export function readBakedUpdates(): BakedUpdates | null {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById(UPDATES_SCRIPT_ID);
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as BakedUpdates;
  } catch {
    return null;
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-09-12" → "12 Sep 2026". A calendar date, so no time-zone conversion. */
export function formatUpdateDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

/** "2026-09" → "September 2026" */
export function formatMonth(yearMonth: string): string {
  const [y, m] = yearMonth.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Group a newest-first list into months, keeping order. */
export function groupByMonth(updates: SiteUpdate[]): { month: string; updates: SiteUpdate[] }[] {
  const groups: { month: string; updates: SiteUpdate[] }[] = [];
  for (const u of updates) {
    const month = u.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.updates.push(u);
    else groups.push({ month, updates: [u] });
  }
  return groups;
}

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
