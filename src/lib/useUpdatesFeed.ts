import { useCallback, useContext, useEffect, useState } from 'react';
import { fetchUpdates } from './updates';
import type { BakedUpdates, SiteUpdate, UpdatesPage } from './updates';
import { BakedUpdatesContext } from './updatesContext';

// ─────────────────────────────────────────────────────────────────────────────
// Hydration-safe access to the updates feed.
//
// The first render uses only the data baked into the page, identical on the
// server and in the browser, so hydration matches. Fresh data is fetched in an
// effect afterwards. A page reached by in-app navigation has no baked data for
// its feed, so it shows a loading state and fetches.
// ─────────────────────────────────────────────────────────────────────────────

export function useBakedUpdates(): BakedUpdates | null {
  return useContext(BakedUpdatesContext);
}

function merge(first: SiteUpdate[], rest: SiteUpdate[]): SiteUpdate[] {
  const seen = new Set(first.map((u) => u.id));
  return [...first, ...rest.filter((u) => !seen.has(u.id))];
}

interface FeedState {
  key: string;
  page: UpdatesPage | null;
  failed: boolean;
}

export interface Feed {
  updates: SiteUpdate[] | null;
  hasMore: boolean;
  failed: boolean;
  loadingMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

export function useUpdatesFeed(key: string, pageSize = 20): Feed {
  const baked = useBakedUpdates();
  const bakedPage = baked?.feeds[key] ?? null;

  const [state, setState] = useState<FeedState>({ key, page: bakedPage, failed: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Switching filters reuses this component; start the new feed from its own
  // baked data rather than showing the previous feed's posts.
  if (state.key !== key) {
    setState({ key, page: bakedPage, failed: false });
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchUpdates(key, { limit: pageSize, signal: controller.signal })
      .then((fresh) =>
        setState((s) => {
          if (s.key !== key) return s;
          // Keep anything "Load more" already added beyond the first page.
          const loadedMore = s.page && s.page.updates.length > fresh.updates.length;
          return {
            key,
            failed: false,
            page: loadedMore
              ? { updates: merge(fresh.updates, s.page!.updates), nextCursor: s.page!.nextCursor }
              : fresh,
          };
        })
      )
      .catch(() => {
        if (controller.signal.aborted) return;
        // Baked data is still perfectly good; only flag failure if we have nothing.
        setState((s) => (s.key === key && !s.page ? { ...s, failed: true } : s));
      });
    return () => controller.abort();
  }, [key, pageSize, attempt]);

  const cursor = state.key === key ? state.page?.nextCursor : null;

  const loadMore = useCallback(() => {
    if (!cursor) return;
    setLoadingMore(true);
    fetchUpdates(key, { before: cursor, limit: pageSize })
      .then((next) =>
        setState((s) =>
          s.key !== key || !s.page
            ? s
            : { ...s, page: { updates: merge(s.page.updates, next.updates), nextCursor: next.nextCursor } }
        )
      )
      .catch(() => {
        /* the button stays, so the visitor can try again */
      })
      .finally(() => setLoadingMore(false));
  }, [key, cursor, pageSize]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, failed: false }));
    setAttempt((n) => n + 1);
  }, []);

  const page = state.key === key ? state.page : bakedPage;
  return {
    updates: page?.updates ?? null,
    hasMore: !!page?.nextCursor,
    failed: state.key === key && state.failed,
    loadingMore,
    loadMore,
    retry,
  };
}
