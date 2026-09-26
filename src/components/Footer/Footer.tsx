import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUp } from 'lucide-react';
import { YoutubeIcon, InstagramIcon, FacebookIcon } from '../icons/SocialIcons';
import { company } from '../../data/company';
import './Footer.css';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer" id="footer">
      <div className="footer__top container">
        <div className="footer__brand">
          <img src="/images/logo-light.svg" alt={company.name} className="footer__logo" />
          <p className="footer__tagline">{company.tagline}</p>
          <p className="footer__description">
            Building trust, delivering excellence for over 29 years across South India.
          </p>
          {company.trustHighlights.length > 0 && (
            <ul className="footer__trust">
              {company.trustHighlights.map((t) => (
                <li key={t.label}>{t.label}</li>
              ))}
            </ul>
          )}
          <div className="footer__social">
            <a href={company.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" id="footer-youtube">
              <YoutubeIcon size={20} />
            </a>
            <a href={company.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" id="footer-instagram">
              <InstagramIcon size={20} />
            </a>
            <a href={company.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" id="footer-facebook">
              <FacebookIcon size={20} />
            </a>
          </div>
        </div>

        <div className="footer__links">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/services">Services</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/updates">Construction Updates</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer__links">
          <h4>Our Services</h4>
          <Link to="/services">Home Construction</Link>
          <Link to="/services">Renovation</Link>
          <Link to="/services">Interior Design</Link>
          <Link to="/services">Commercial Buildings</Link>
          <Link to="/services">Architecture Consulting</Link>
        </div>

        <div className="footer__contact">
          <h4>Get In Touch</h4>
          <a href={`tel:${company.phone}`} className="footer__contact-item" id="footer-phone">
            <Phone size={16} />
            <span>{company.phone}</span>
          </a>
          <a href={`tel:${company.phoneSecondary}`} className="footer__contact-item" id="footer-phone-alt">
            <Phone size={16} />
            <span>{company.phoneSecondary}</span>
          </a>
          <a href={`mailto:${company.email}`} className="footer__contact-item">
            <Mail size={16} />
            <span>{company.email}</span>
          </a>
          <div className="footer__contact-item">
            <MapPin size={16} />
            <span>{company.address}</span>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <button className="footer__scroll-top" onClick={scrollToTop} aria-label="Scroll to top" id="scroll-top-btn">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
