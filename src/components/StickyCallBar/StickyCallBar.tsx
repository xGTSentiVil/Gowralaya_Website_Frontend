import { Phone, MessageCircle } from 'lucide-react';
import { company } from '../../data/company';
import { track } from '../../lib/analytics';
import './StickyCallBar.css';

/**
 * Fixed bottom action bar for mobile (hidden ≥768px via CSS).
 * Primary = Call Now (tel:), secondary = WhatsApp — the frictionless contact layer.
 */
export default function StickyCallBar() {
  const whatsappUrl = `https://wa.me/${company.phoneRaw}?text=${encodeURIComponent(company.whatsappDefaultMsg)}`;

  return (
    <div className="sticky-call-bar" id="sticky-call-bar" role="region" aria-label="Quick contact">
      <a href={`tel:${company.phone}`} className="sticky-call-bar__btn sticky-call-bar__btn--call" id="sticky-call" onClick={() => track('call_click', { source: 'sticky_bar' })}>
        <Phone size={18} />
        Call Now
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="sticky-call-bar__btn sticky-call-bar__btn--wa"
        id="sticky-whatsapp"
        onClick={() => track('whatsapp_click', { source: 'sticky_bar' })}
      >
        <MessageCircle size={18} />
        WhatsApp
      </a>
    </div>
  );
}
