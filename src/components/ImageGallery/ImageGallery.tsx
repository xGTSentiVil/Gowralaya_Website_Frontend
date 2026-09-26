import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, ImageOff, Play } from 'lucide-react';
import './ImageGallery.css';

export interface MediaItem {
  type: 'image' | 'video';
  src: string;
}

interface ImageGalleryProps {
  /** Photos. */
  images: string[];
  /** Videos, shown as tiles with a play badge alongside the photos. */
  videos?: string[];
  projectName: string;
  /**
   * Alt-text prefix. Defaults to `projectName`, but the caller can pass a
   * fuller description (project + locality) so image search has real context
   * without changing the visible hover caption.
   */
  altPrefix?: string;
  /**
   * Smaller versions of `images`, same order. The grid shows these and the
   * lightbox shows the full image, so a page of many posts stays light.
   */
  thumbnails?: string[];
  /**
   * 'gallery' (default): the project gallery, first tile a large hero cell.
   * 'compact': a tight 1/2/3/4+ layout for small sets, such as one site update.
   */
  variant?: 'gallery' | 'compact';
}

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #8B7355 0%, #6B4C3B 100%)',
  'linear-gradient(135deg, #5A7A4A 0%, #3A5A2A 100%)',
  'linear-gradient(135deg, #5C3D2E 0%, #3C2415 100%)',
  'linear-gradient(135deg, #C9A84C 0%, #8B6914 100%)',
  'linear-gradient(135deg, #4A6A8A 0%, #2A4A6A 100%)',
  'linear-gradient(135deg, #7A6245 0%, #5A4225 100%)',
];

/* ── Grid tiles ──────────────────────────────────────────────────────────── */

function ImageTile({ src, index, projectName, altPrefix }: { src: string; index: number; projectName: string; altPrefix?: string }) {
  // `src` here is the thumbnail when one was provided.
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className="image-gallery__placeholder"
        style={{ background: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length] }}
      >
        <ImageOff size={28} />
        <span>{projectName} — Image {index + 1}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`${altPrefix ?? projectName} – image ${index + 1}`}
      className="image-gallery__img"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Video tile. `preload="metadata"` pulls just enough to paint the first frame
 * as the thumbnail — the clip itself only downloads when it's opened.
 */
function VideoTile({ src }: { src: string }) {
  return (
    <>
      <video
        src={src}
        className="image-gallery__img image-gallery__video"
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
      />
      <span className="image-gallery__play" aria-hidden="true">
        <Play size={22} fill="currentColor" />
      </span>
    </>
  );
}

/* ── Lightbox ────────────────────────────────────────────────────────────── */

function LightboxMedia({ item, index, projectName, altPrefix }: { item: MediaItem; index: number; projectName: string; altPrefix?: string }) {
  const [failed, setFailed] = useState(false);

  if (item.type === 'video') {
    return (
      <video
        key={item.src}
        src={item.src}
        className="lightbox__video"
        controls
        autoPlay
        playsInline
        preload="auto"
      />
    );
  }

  return failed ? (
    <div
      className="lightbox__fallback"
      style={{ background: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length] }}
    >
      <ImageOff size={56} />
      <span>{projectName} — Image {index + 1}</span>
    </div>
  ) : (
    <img
      src={item.src}
      alt={`${altPrefix ?? projectName} – image ${index + 1}`}
      className="lightbox__img"
      onError={() => setFailed(true)}
    />
  );
}

export default function ImageGallery({
  images,
  videos = [],
  projectName,
  altPrefix,
  thumbnails,
  variant = 'gallery',
}: ImageGalleryProps) {
  // Photos first: the opening tile is styled as a large hero cell, so it should
  // be a photograph rather than a video still.
  const items: MediaItem[] = [
    ...images.map((src) => ({ type: 'image' as const, src })),
    ...videos.map((src) => ({ type: 'video' as const, src })),
  ];

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const open = lightboxIndex !== null;

  const close = () => setLightboxIndex(null);
  const goNext = () => setLightboxIndex((i) => (i === null ? i : (i + 1) % items.length));
  const goPrev = () => setLightboxIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length));

  // Keyboard: Esc closes, arrows step through — same as the photo experience.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, items.length]);

  if (items.length === 0) return null;

  return (
    <>
      <div
        className={
          variant === 'compact'
            ? `image-gallery image-gallery--compact image-gallery--count-${Math.min(items.length, 5)}`
            : 'image-gallery'
        }
        // A page of updates holds many galleries; only the project gallery is unique.
        id={variant === 'gallery' ? 'project-gallery' : undefined}
      >
        {items.map((item, i) => (
          <button
            key={item.src}
            type="button"
            className={`image-gallery__item ${item.type === 'video' ? 'image-gallery__item--video' : ''}`}
            onClick={() => setLightboxIndex(i)}
            aria-label={item.type === 'video' ? `Play video ${i + 1}` : `View image ${i + 1}`}
          >
            {item.type === 'video' ? (
              <VideoTile src={item.src} />
            ) : (
              <ImageTile
                src={thumbnails?.[i] ?? item.src}
                index={i}
                projectName={projectName}
                altPrefix={altPrefix}
              />
            )}
            <span className="image-gallery__overlay">
              <span>{item.type === 'video' ? 'Play' : 'View'}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Rendered into <body>: ScrollReveal's `transform` on an ancestor would
          otherwise become the containing block for this fixed overlay, throwing
          the media off-centre and pushing the close button off-screen. */}
      {open && createPortal(
        <div className="lightbox" onClick={close} role="dialog" aria-modal="true">
          <button className="lightbox__close" onClick={close} aria-label="Close">
            <X size={24} />
          </button>

          {items.length > 1 && (
            <button
              className="lightbox__nav lightbox__nav--prev"
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              aria-label="Previous"
            >
              <ChevronLeft size={32} />
            </button>
          )}

          <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
            <LightboxMedia
              item={items[lightboxIndex!]}
              index={lightboxIndex!}
              projectName={projectName}
              altPrefix={altPrefix}
            />
          </div>

          {items.length > 1 && (
            <button
              className="lightbox__nav lightbox__nav--next"
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              aria-label="Next"
            >
              <ChevronRight size={32} />
            </button>
          )}

          <div className="lightbox__counter">
            {lightboxIndex! + 1} / {items.length}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
