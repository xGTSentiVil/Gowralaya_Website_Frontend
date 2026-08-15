import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import './ImageGallery.css';

interface ImageGalleryProps {
  images: string[];
  projectName: string;
}

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #8B7355 0%, #6B4C3B 100%)',
  'linear-gradient(135deg, #5A7A4A 0%, #3A5A2A 100%)',
  'linear-gradient(135deg, #5C3D2E 0%, #3C2415 100%)',
  'linear-gradient(135deg, #C9A84C 0%, #8B6914 100%)',
  'linear-gradient(135deg, #4A6A8A 0%, #2A4A6A 100%)',
  'linear-gradient(135deg, #7A6245 0%, #5A4225 100%)',
];

interface GalleryItemProps {
  src: string;
  index: number;
  projectName: string;
  onClick: () => void;
}

function GalleryItem({ src, index, projectName, onClick }: GalleryItemProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="image-gallery__item"
      onClick={onClick}
      style={failed ? { background: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length] } : undefined}
    >
      {!failed ? (
        <img
          src={src}
          alt={`${projectName} – image ${index + 1}`}
          className="image-gallery__img"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="image-gallery__placeholder">
          <ImageOff size={28} />
          <span>{projectName} — Image {index + 1}</span>
        </div>
      )}
      <div className="image-gallery__overlay">
        <span>View</span>
      </div>
    </div>
  );
}

function LightboxImage({ src, index, projectName }: { src: string; index: number; projectName: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div
      className="lightbox__image"
      style={{ background: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length] }}
    >
      <div className="lightbox__placeholder">
        <ImageOff size={56} />
        <span>{projectName} — Image {index + 1}</span>
      </div>
    </div>
  ) : (
    <img
      src={src}
      alt={`${projectName} – image ${index + 1}`}
      className="lightbox__img"
      onError={() => setFailed(true)}
    />
  );
}

export default function ImageGallery({ images, projectName }: ImageGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // If no images provided, show a single placeholder slot
  const displayImages = images.length > 0 ? images : [''];

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const goNext = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % displayImages.length);
    }
  };

  const goPrev = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + displayImages.length) % displayImages.length);
    }
  };

  return (
    <>
      <div className="image-gallery" id="project-gallery">
        {displayImages.map((src, i) => (
          <GalleryItem
            key={i}
            src={src}
            index={i}
            projectName={projectName}
            onClick={() => openLightbox(i)}
          />
        ))}
      </div>

      {lightboxIndex !== null && (
        <div className="lightbox" onClick={closeLightbox}>
          <button className="lightbox__close" onClick={closeLightbox} aria-label="Close">
            <X size={24} />
          </button>

          <button
            className="lightbox__nav lightbox__nav--prev"
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            aria-label="Previous"
          >
            <ChevronLeft size={32} />
          </button>

          <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
            <LightboxImage
              src={displayImages[lightboxIndex]}
              index={lightboxIndex}
              projectName={projectName}
            />
            <div className="lightbox__counter">
              {lightboxIndex + 1} / {displayImages.length}
            </div>
          </div>

          <button
            className="lightbox__nav lightbox__nav--next"
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            aria-label="Next"
          >
            <ChevronRight size={32} />
          </button>
        </div>
      )}
    </>
  );
}
