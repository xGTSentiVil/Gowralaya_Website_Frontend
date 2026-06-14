import type { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import type { MaterialSpec } from '../../data/company';
import './MaterialSpecs.css';

interface MaterialSpecsProps {
  items: MaterialSpec[];
}

/**
 * "What goes into your home" — quality / material spec list.
 * Renders NOTHING when `items` is empty (structure only until verified specs are added).
 */
export default function MaterialSpecs({ items }: MaterialSpecsProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="material-specs">
      {items.map((spec) => {
        const Icon: LucideIcon =
          (Icons as unknown as Record<string, LucideIcon>)[spec.icon] || Icons.CheckCircle2;
        return (
          <div className="material-specs__item" key={spec.label}>
            <div className="material-specs__icon">
              <Icon size={22} />
            </div>
            <div>
              <span className="material-specs__label">{spec.label}</span>
              <span className="material-specs__value">{spec.value}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
