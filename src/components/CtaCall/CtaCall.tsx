import { Phone } from 'lucide-react';
import { company } from '../../data/company';
import { track } from '../../lib/analytics';

interface CtaCallProps {
  /** Show the small "Call Now" eyebrow above the number. */
  withLabel?: boolean;
  /** Override the visible text (defaults to the phone number). */
  label?: string;
  className?: string;
  id?: string;
}

/**
 * Canonical primary conversion button — a high-contrast gold "Call Now" tel: link.
 * Reused in the navbar, hero, section bands and project detail.
 */
export default function CtaCall({ withLabel = false, label, className = '', id }: CtaCallProps) {
  return (
    <a
      href={`tel:${company.phone}`}
      className={`cta-call ${className}`}
      id={id}
      onClick={() => track('call_click', { source: id ?? 'cta' })}
    >
      <Phone size={18} />
      {withLabel ? (
        <span className="cta-call__sub">
          <small>Call Now</small>
          {label || company.phone}
        </span>
      ) : (
        <span>{label || 'Call Now'}</span>
      )}
    </a>
  );
}
