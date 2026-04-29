import { Mail } from 'lucide-react';
import { YoutubeIcon, InstagramIcon, FacebookIcon } from '../icons/SocialIcons';
import { company } from '../../data/company';
import './SocialIcons.css';

interface SocialIconsProps {
  variant?: 'default' | 'light' | 'large';
  showEmail?: boolean;
}

export default function SocialIcons({ variant = 'default', showEmail = true }: SocialIconsProps) {
  const iconSize = variant === 'large' ? 22 : 18;

  return (
    <div className={`social-icons social-icons--${variant}`}>
      {showEmail && (
        <a href={`mailto:${company.email}`} aria-label="Email" className="social-icon" id="social-email">
          <Mail size={iconSize} />
        </a>
      )}
      <a href={company.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="social-icon" id="social-youtube">
        <YoutubeIcon size={iconSize} />
      </a>
      <a href={company.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social-icon" id="social-instagram">
        <InstagramIcon size={iconSize} />
      </a>
      <a href={company.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="social-icon" id="social-facebook">
        <FacebookIcon size={iconSize} />
      </a>
    </div>
  );
}
