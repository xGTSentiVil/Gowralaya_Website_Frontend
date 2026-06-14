import { Quote, Star } from 'lucide-react';
import type { Testimonial } from '../../data/company';
import ScrollReveal from '../ScrollReveal/ScrollReveal';
import './Testimonials.css';

interface TestimonialsProps {
  items: Testimonial[];
}

/**
 * Client testimonials grid.
 * Renders NOTHING when `items` is empty (structure only until real reviews are added).
 */
export default function Testimonials({ items }: TestimonialsProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="testimonials section bg-secondary" id="testimonials">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <p className="eyebrow eyebrow--center">In Their Words</p>
            <h2>What Our Families Say</h2>
          </div>
        </ScrollReveal>
        <div className="testimonials__grid">
          {items.map((t, i) => (
            <ScrollReveal key={t.name + i} delay={i * 100}>
              <figure className="testimonials__card">
                <Quote className="testimonials__mark" size={30} />
                {t.rating && (
                  <div className="testimonials__stars" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: t.rating }).map((_, s) => (
                      <Star key={s} size={16} fill="currentColor" />
                    ))}
                  </div>
                )}
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <span className="testimonials__name">{t.name}</span>
                  <span className="testimonials__loc">{t.location}</span>
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
