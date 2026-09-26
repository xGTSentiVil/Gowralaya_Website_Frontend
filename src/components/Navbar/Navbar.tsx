import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Phone, Menu, X } from 'lucide-react';
import { company } from '../../data/company';
import './Navbar.css';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/services', label: 'Services' },
    { path: '/projects', label: 'Projects' },
    { path: '/updates', label: 'Updates' },
    { path: '/contact', label: 'Contact' },
  ];

  return (
    <nav
      className={`navbar ${isScrolled ? 'navbar--scrolled' : ''} ${isMobileOpen ? 'navbar--menu-open' : ''}`}
      id="main-navbar"
    >
      <div className="navbar__container container">
        <Link to="/" className="navbar__logo" id="nav-logo">
          {/* Light logo over the dark hero (transparent navbar); full-colour logo once scrolled onto the cream bar */}
          <img src={isScrolled ? '/images/logo.svg' : '/images/logo-light.svg'} alt={company.name} />
        </Link>

        <div className={`navbar__links ${isMobileOpen ? 'navbar__links--open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`navbar__link ${location.pathname === link.path || (link.path === '/updates' && location.pathname.startsWith('/updates/')) ? 'navbar__link--active' : ''}`}
              id={`nav-link-${link.label.toLowerCase()}`}
            >
              {link.label}
            </Link>
          ))}
          <a href={`tel:${company.phone}`} className="navbar__cta" id="nav-call-btn">
            <Phone size={16} />
            <span>Call Now</span>
          </a>
        </div>

        <button
          className="navbar__toggle"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle navigation"
          id="nav-toggle"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileOpen && (
        <div className="navbar__overlay" onClick={() => setIsMobileOpen(false)} />
      )}
    </nav>
  );
}
