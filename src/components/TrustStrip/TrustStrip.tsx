import type { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import type { TrustHighlight } from '../../data/company';
import './TrustStrip.css';

interface TrustStripProps {
  items: TrustHighlight[];
  /** Render on a dark band (adjusts colors). */
  onDark?: boolean;
  className?: string;
}

/**
 * Row of trust badges (approvals / certifications).
 * Renders NOTHING when `items` is empty — so no unverified claim ever ships.
 */
export default function TrustStrip({ items, onDark = false, className = '' }: TrustStripProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className={`trust-strip ${onDark ? 'trust-strip--dark' : ''} ${className}`}>
      {items.map((item) => {
        const Icon: LucideIcon =
          (Icons as unknown as Record<string, LucideIcon>)[item.icon] || Icons.BadgeCheck;
        return (
          <div className="trust-badge" key={item.label}>
            <Icon size={20} />
            <span>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}
