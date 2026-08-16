import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './VideoModal.css';

interface VideoModalProps {
  src: string;
  title?: string;
  subtitle?: string;
  poster?: string;
  onClose: () => void;
}

/**
 * Lightweight full-screen player.
 *
 * The <video> uses preload="none", so the file is only fetched once this modal
 * mounts — nothing heavy is downloaded while the visitor is just browsing.
 */
export default function VideoModal({ src, title, subtitle, poster, onClose }: VideoModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // Portalled to <body> so an ancestor `transform` (e.g. ScrollReveal) can't
  // become the containing block and knock this fixed overlay off-screen.
  return createPortal(
    <div className="vmodal" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <button className="vmodal__close" onClick={onClose} aria-label="Close video">
        <X size={24} />
      </button>
      <div className="vmodal__inner" onClick={(e) => e.stopPropagation()}>
        <video
          src={src}
          poster={poster}
          controls
          autoPlay
          preload="none"
          playsInline
          className="vmodal__player"
        />
        {(title || subtitle) && (
          <div className="vmodal__caption">
            {title && <strong>{title}</strong>}
            {subtitle && <span>{subtitle}</span>}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
