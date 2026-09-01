// ─────────────────────────────────────────────────────────────────────────────
// Resolving a React.lazy component before it is rendered.
//
// Used on both sides of the prerender, for the same underlying reason: a lazy
// component that is still loading makes its Suspense boundary suspend, and a
// suspended boundary breaks prerendered pages.
//
//   • Build time (entry-server): if a boundary suspends, renderToString emits
//     the fallback instead of the page.
//   • Hydration (main.tsx): React cannot hydrate a boundary whose component is
//     not there yet, so it logs error #419 and throws away the prerendered
//     markup to client-render that subtree instead.
//
// Both disappear once the module is resolved up front.
// ─────────────────────────────────────────────────────────────────────────────

/** The private shape of a React.lazy component. */
interface LazyInternals {
  _payload?: unknown;
  _init?: (payload: unknown) => unknown;
}

const isThenable = (v: unknown): v is Promise<unknown> =>
  typeof v === 'object' && v !== null && typeof (v as Promise<unknown>).then === 'function';

/**
 * Drive a React.lazy to its resolved state.
 *
 * `_init` throws the pending import promise the first time; awaiting it and
 * calling again returns the module synchronously. Afterwards, rendering the
 * component never suspends.
 *
 * Never rejects: a chunk that genuinely fails to load should fall through to
 * React's own Suspense/error handling rather than blocking startup.
 */
export async function warmLazy(component: unknown): Promise<void> {
  const lazy = component as LazyInternals;
  if (!lazy?._init || lazy._payload === undefined) return;

  // Uninitialised -> pending -> resolved is at most three calls.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      lazy._init(lazy._payload);
      return;
    } catch (thrown) {
      if (!isThenable(thrown)) return;
      try {
        await thrown;
      } catch {
        return;
      }
    }
  }
}

export const warmAll = (components: unknown[]): Promise<void[]> =>
  Promise.all(components.map(warmLazy));
