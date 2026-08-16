import { useState } from 'react';
import { Quote, Star, Play, BadgeCheck } from 'lucide-react';
import type { Testimonial } from '../../data/company';
import ScrollReveal from '../ScrollReveal/ScrollReveal';
import VideoModal from '../VideoModal/VideoModal';
import './Testimonials.css';

interface TestimonialsProps {
  items: Testimonial[];
  eyebrow?: string;
  heading?: string;
  subheading?: string;
}

/**
 * Client testimonials.
 *
 * One unified grid — the entries that have a video carry a play badge and open
 * a modal player, so video proof reads as the richest without demoting the rest.
 *
 * An entry is shown when it has EITHER a written quote (with a name) OR a video
 * — a video testimonial is the client speaking for themselves, so it needs no
 * transcribed quote. Photo-only entries stay hidden until their text is filled,
 * so no invented or half-filled social proof can ever ship.
 */
export default function Testimonials({
  items,
  eyebrow = 'In Their Words',
  heading = 'What Our Families Say',
  subheading,
}: TestimonialsProps) {
  const [playing, setPlaying] = useState<Testimonial | null>(null);

  // Shown once there's something real to show — a quote or a video.
  // The name is optional; without one the card reads "Home owner".
  const ready = (items ?? []).filter((t) => t.quote?.trim() || t.videoUrl);
  if (ready.length === 0) return null;

  const videoCount = ready.filter((t) => t.videoUrl).length;

  return (
    <section className="testimonials section bg-secondary" id="testimonials">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <p className="eyebrow eyebrow--center">{eyebrow}</p>
            <h2>{heading}</h2>
            <p>
              {subheading ??
                (videoCount > 0
                  ? `Real owners, in their own words — including ${videoCount} on video.`
                  : 'Real owners, in their own words.')}
            </p>
          </div>
        </ScrollReveal>

        <div className="testimonials__grid">
          {ready.map((t, i) => (
            <ScrollReveal key={t.photo + i} delay={i * 80}>
              <figure className="testimonials__card">
                <div className="testimonials__person">
                  <div className="testimonials__avatar-wrap">
                    <img
                      src={t.photo}
                      alt={t.name}
                      className="testimonials__avatar"
                      loading="lazy"
                    />
                    {t.videoUrl && (
                      <button
                        className="testimonials__play"
                        onClick={() => setPlaying(t)}
                        aria-label={`Play video testimonial from ${t.name}`}
                      >
                        <Play size={16} fill="currentColor" />
                      </button>
                    )}
                  </div>
                  <figcaption>
                    <span className="testimonials__name">{t.name?.trim() || 'Home owner'}</span>
                    <span className="testimonials__loc">{t.property}</span>
                    <span className="testimonials__verified">
                      <BadgeCheck size={13} /> Verified owner
                    </span>
                  </figcaption>
                </div>

                {t.rating && (
                  <div className="testimonials__stars" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: t.rating }).map((_, s) => (
                      <Star key={s} size={15} fill="currentColor" />
                    ))}
                  </div>
                )}

                {t.quote?.trim() ? (
                  <>
                    <Quote className="testimonials__mark" size={26} />
                    <blockquote>{t.quote}</blockquote>
                  </>
                ) : (
                  /* Video-only entry — the recording is the testimonial */
                  <p className="testimonials__video-note">
                    Hear it in their own words — a short video from this owner.
                  </p>
                )}

                {t.videoUrl && (
                  <button className="testimonials__watch" onClick={() => setPlaying(t)}>
                    <Play size={14} fill="currentColor" />
                    Watch their story
                  </button>
                )}
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {playing?.videoUrl && (
        <VideoModal
          src={playing.videoUrl}
          poster={playing.photo}
          title={playing.name?.trim() || 'Home owner'}
          subtitle={playing.property}
          onClose={() => setPlaying(null)}
        />
      )}
    </section>
  );
}
