import { createContext } from 'react';
import type { BakedUpdates } from './updates';

/** The site-updates data prerendered into the current page (see lib/updates.ts). */
export const BakedUpdatesContext = createContext<BakedUpdates | null>(null);
