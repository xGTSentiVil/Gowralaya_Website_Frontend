// ─────────────────────────────────────────────────────────────────────────────
// Icon registry
//
// Data files (company.ts, services.ts) reference lucide icons BY NAME, e.g.
//   { value: '29+', label: 'Years of Experience', icon: 'Award' }
//
// Importing the whole library (`import * as Icons from 'lucide-react'`) to look
// those up defeats tree-shaking and pulls every icon into the bundle. Instead we
// import only the ones we actually offer and resolve names against this map.
//
// ► Using a new icon name in a data file? Add it here too, or it falls back.
// Browse names at https://lucide.dev/icons
// ─────────────────────────────────────────────────────────────────────────────

import type { LucideIcon } from 'lucide-react';
import {
  // Stats
  Award, Users, Building, Building2, MapPin,
  // Services
  Home, Hammer, Palette, ClipboardList, Compass, Wrench, PaintRoller,
  // Trust / approvals
  BadgeCheck, ShieldCheck, FileCheck, ScrollText, Landmark, Handshake,
  // Materials / quality
  Layers, DoorOpen, Blocks, BrickWall, Droplets, Zap, Lightbulb, Ruler, HardHat,
  // Generic
  CheckCircle2, Star, Clock, Sparkles, ThumbsUp, TrendingUp,
} from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  Award, Users, Building, Building2, MapPin,
  Home, Hammer, Palette, ClipboardList, Compass, Wrench, PaintRoller,
  BadgeCheck, ShieldCheck, FileCheck, ScrollText, Landmark, Handshake,
  Layers, DoorOpen, Blocks, BrickWall, Droplets, Zap, Lightbulb, Ruler, HardHat,
  CheckCircle2, Star, Clock, Sparkles, ThumbsUp, TrendingUp,
};

/** Resolve an icon name from data, falling back when the name isn't registered. */
export function getIcon(name: string, fallback: LucideIcon = CheckCircle2): LucideIcon {
  return ICONS[name] ?? fallback;
}
