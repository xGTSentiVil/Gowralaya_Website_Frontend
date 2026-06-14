import { Phone, MessageCircle } from 'lucide-react';
import { company } from '../../data/company';
import './StickyCallBar.css';

/**
 * Fixed bottom action bar for mobile (hidden ≥768px via CSS).
 * Primary = Call Now (tel:), secondary = WhatsApp — the frictionless contact layer.
 */
export default function StickyCallBar() {
  const whatsappUrl = `https://wa.me/${company.phoneRaw}?text=${encodeURIComponent(company.whatsappDefaultMsg)}`;

  return (
    <div className="sticky-call-bar" id="sticky-call-bar" role="region" aria-label="Quick contact">
      <a href={`tel:${company.phone}`} className="sticky-call-bar__btn sticky-call-bar__btn--call" id="sticky-call">
        <Phone size={18} />
        Call Now
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="sticky-call-bar__btn sticky-call-bar__btn--wa"
        id="sticky-whatsapp"
      >
        <MessageCircle size={18} />
        WhatsApp
      </a>
    </div>
  );
}
