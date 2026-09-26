import { BrowserRouter } from 'react-router-dom';
import AppShell from './AppShell';
import UpdatesProvider from './lib/UpdatesProvider';
import type { BakedUpdates } from './lib/updates';

/** `baked`: the site-updates data prerendered into this page, if any (see lib/updates.ts). */
export default function App({ baked = null }: { baked?: BakedUpdates | null }) {
  return (
    <UpdatesProvider baked={baked}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </UpdatesProvider>
  );
}
