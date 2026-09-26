/* eslint-disable react-refresh/only-export-components -- build-time SSR entry for scripts/prerender.mjs; never hot-reloaded */
// Server entry, used only at build time by scripts/prerender.mjs.
//
// Renders each route to static HTML so crawlers and link-preview bots receive
// real content instead of an empty <div id="root">.
//
// Why renderToString and not a streaming renderer:
//
// The streaming APIs (renderToPipeableStream, and react-dom/static's
// prerenderToNodeStream) flush the shell once their buffer fills. A Suspense
// boundary holding more content than that buffer is written as a *pending*
// boundary — <!--$?--> plus <template id="B:0"> and the fallback — with the
// real content appended in a <div hidden> and moved into place by a script.
// That happens on payload size alone, even when nothing suspends, so every
// page here hit it. The consequences are bad in both directions:
//   • without JavaScript the page's content sits inside a hidden div, which is
//     exactly the shape search engines discount, and
//   • on hydration React sees a still-pending boundary, waits for stream data
//     that never arrives, and leaves the whole route dehydrated — so the page
//     never becomes interactive.
//
// renderToString is synchronous, so it has no flush heuristic: it emits the
// completed boundary form (<!--$-->) that hydration expects. Its one condition
// is that nothing may suspend, which warmAll(lazyRoutes) guarantees by settling
// every route module before the render begins.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import AppShell from './AppShell';
import { lazyRoutes } from './routes';
import { projects } from './data/projects';
import { warmAll } from './lib/warmLazy';
import UpdatesProvider from './lib/UpdatesProvider';
import type { BakedUpdates } from './lib/updates';

export async function render(url: string, baked: BakedUpdates | null = null): Promise<string> {
  // Nothing may suspend — see the note above.
  await warmAll(lazyRoutes);

  return renderToString(
    <StrictMode>
      <UpdatesProvider baked={baked}>
        <StaticRouter location={url}>
          <AppShell />
        </StaticRouter>
      </UpdatesProvider>
    </StrictMode>
  );
}

export { getRouteMeta, getAllRoutes, SITE_URL } from './lib/seo';
export { ALL, GENERAL, UPDATES_SCRIPT_ID } from './lib/updates';

/** Published as /data/projects.json for the updates portal's project picker. */
export function projectsManifest() {
  return projects.map(({ id, name, location, status }) => ({ id, name, location, status }));
}
