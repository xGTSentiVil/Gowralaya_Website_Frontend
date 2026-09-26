import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.tsx'
import { lazyRouteFor } from './routes'
import { warmLazy } from './lib/warmLazy'
import { readBakedUpdates } from './lib/updates'
import { installContactTracking } from './lib/analytics'
import { recordAdVisit } from './lib/adVisit'

const container = document.getElementById('root')!

// Before the first render: note a Google Ads arrival, and start counting every
// call / WhatsApp click as a lead (see lib/analytics.ts).
recordAdVisit()
installContactTracking()

// The updates data the build rendered into this page. Hydrating with the same
// data the server used is what keeps the first client render identical.
const baked = readBakedUpdates()

function mount() {
  createRoot(container).render(
    <StrictMode>
      <App baked={baked} />
    </StrictMode>
  )
}

function hydrate() {
  hydrateRoot(
    container,
    <StrictMode>
      <App baked={baked} />
    </StrictMode>
  )
}

if (container.hasChildNodes()) {
  // Pages are prerendered (scripts/prerender.mjs), so the markup is already
  // there. Hydrating reuses it instead of throwing it away and repainting.
  //
  // Every route except Home is React.lazy, and React cannot hydrate a Suspense
  // boundary whose component has not loaded — it reports error #419 and
  // client-renders the subtree instead, discarding the prerendered HTML. So
  // resolve this route's chunk first. The prerendered <head> carries a
  // modulepreload for it, so it is already in the cache and this is quick.
  const route = lazyRouteFor(window.location.pathname)
  if (route) {
    warmLazy(route).then(hydrate)
  } else {
    hydrate()
  }
} else {
  mount()
}
