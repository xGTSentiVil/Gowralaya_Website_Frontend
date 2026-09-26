import type { ReactNode } from 'react';
import { BakedUpdatesContext } from './updatesContext';
import type { BakedUpdates } from './updates';

export default function UpdatesProvider({ baked, children }: { baked: BakedUpdates | null; children: ReactNode }) {
  return <BakedUpdatesContext.Provider value={baked}>{children}</BakedUpdatesContext.Provider>;
}
