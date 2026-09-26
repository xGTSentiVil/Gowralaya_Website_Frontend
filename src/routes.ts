import { lazy } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// The lazily loaded pages.
//
// Home ships in the main bundle so the landing view paints immediately.
// Everything else is split out and fetched on navigation, keeping the initial
// download small — heavy media (galleries, videos) then loads on demand.
//
// These stay lazy for the browser. Both the prerenderer and main.tsx resolve the
// chunk they need before rendering (see lib/warmLazy.ts), so the static HTML
// contains the full page and hydration reuses it.
//
// Kept out of AppShell.tsx so that file exports only a component, which is what
// React Fast Refresh needs to hot-reload it during development.
// ─────────────────────────────────────────────────────────────────────────────

export const About         = lazy(() => import('./pages/About/About'));
export const Services      = lazy(() => import('./pages/Services/Services'));
export const Projects      = lazy(() => import('./pages/Projects/Projects'));
export const ProjectDetail = lazy(() => import('./pages/ProjectDetail/ProjectDetail'));
export const Contact       = lazy(() => import('./pages/Contact/Contact'));
export const Updates       = lazy(() => import('./pages/Updates/Updates'));

/**
 * The lazy route components, for callers that need to resolve a chunk before it
 * is rendered (see lib/warmLazy.ts). The prerenderer settles all of them; the
 * browser settles only the one the current URL needs.
 */
export const lazyRoutes = [About, Services, Projects, ProjectDetail, Contact, Updates];

/** The lazy component that renders `pathname`, or null when it is not lazy. */
export function lazyRouteFor(pathname: string): unknown {
  const path = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  if (path === '/about') return About;
  if (path === '/services') return Services;
  if (path === '/projects') return Projects;
  if (path === '/contact') return Contact;
  if (path === '/updates' || path.startsWith('/updates/')) return Updates;
  if (path.startsWith('/projects/')) return ProjectDetail;
  return null;
}
