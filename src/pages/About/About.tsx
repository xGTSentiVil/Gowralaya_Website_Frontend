import { Award, Handshake, Clock, Lightbulb } from 'lucide-react';
import { company } from '../../data/company';
import StatCard from '../../components/StatCard/StatCard';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import TrustStrip from '../../components/TrustStrip/TrustStrip';
import './About.css';

const VALUES = [
  { Icon: Award, title: 'Quality First', desc: 'We never compromise on the quality of materials or workmanship. Every project is built to last generations.' },
  { Icon: Handshake, title: 'Transparency', desc: 'Open communication, honest pricing, and clear timelines. We believe trust is the foundation of every great partnership.' },
  { Icon: Clock, title: 'Timely Delivery', desc: 'We respect your time. Our projects are planned meticulously to ensure on-time delivery without cutting corners.' },
  { Icon: Lightbulb, title: 'Innovation', desc: 'We embrace modern construction techniques and sustainable practices to build smarter, better, and greener.' },
];

export default function About() {
  return (
    <div className="about" id="about-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">Our Story</p>
          <h1>About Us</h1>
          <p className="page-hero__tagline">{company.tagline}</p>
        </div>
      </section>

      {/* About Content */}
      <section className="about-content section">
        <div className="container">
          <div className="about-content__grid">
            <ScrollReveal className="about-content__text">
              <p className="eyebrow">Who We Are</p>
              <h2>29+ Years of Building Excellence</h2>
              <div className="gold-line" style={{ margin: '16px 0 28px' }} />
              {company.aboutDescription.map((para, i) => (
                <p key={i} className="about-content__para">{para}</p>
              ))}
              <div className="about-content__cta">
                <CtaCall withLabel id="about-page-call" />
              </div>
            </ScrollReveal>
            <ScrollReveal className="about-content__owner" delay={100}>
              <div className="photo-frame photo-frame--accent about-content__owner-frame">
                <img src={company.owner.image} alt={company.owner.name} />
                <div className="photo-frame__caption">
                  <h4>{company.owner.name}</h4>
                  <p>{company.owner.title}</p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Certifications / approvals (renders only when data exists) */}
      {company.certifications.length > 0 && (
        <section className="about-certs section bg-secondary" id="about-certs">
          <div className="container">
            <ScrollReveal>
              <div className="section-header">
                <p className="eyebrow eyebrow--center">Credentials</p>
                <h2>Certifications &amp; Approvals</h2>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <TrustStrip items={company.certifications} />
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Stats Section */}
      <section className="about-stats section bg-dark" id="about-stats">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="eyebrow eyebrow--on-dark eyebrow--center">Our Achievements</p>
              <h2>Numbers That Speak</h2>
              <p>A legacy of trust and excellence</p>
            </div>
          </ScrollReveal>
          <div className="about-stats__grid">
            {company.stats.map((stat, i) => (
              <StatCard key={stat.label} value={stat.value} label={stat.label} icon={stat.icon} delay={i * 150} />
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="about-values section">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="eyebrow eyebrow--center">Why Choose Us</p>
              <h2>Our Core Values</h2>
            </div>
          </ScrollReveal>
          <div className="about-values__grid">
            {VALUES.map(({ Icon, title, desc }, i) => (
              <ScrollReveal key={title} delay={i * 100}>
                <div className="about-values__card">
                  <span className="about-values__icon"><Icon size={30} /></span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
