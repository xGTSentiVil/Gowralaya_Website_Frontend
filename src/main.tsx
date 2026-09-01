import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.tsx'
import { lazyRouteFor } from './AppShell'
import { warmLazy } from './lib/warmLazy'

const container = document.getElementById('root')!

function mount() {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

function hydrate() {
  hydrateRoot(
    container,
    <StrictMode>
      <App />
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
