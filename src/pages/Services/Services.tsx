import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { services } from '../../data/services';
import ServiceCard from '../../components/ServiceCard/ServiceCard';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import './Services.css';

export default function Services() {
  return (
    <div className="services-page" id="services-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">What We Do</p>
          <h1>Our Services</h1>
          <p className="page-hero__tagline">Comprehensive construction solutions for every need</p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="services-grid section">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="section-subtitle">Expertise</p>
              <h2>Building Excellence in Every Field</h2>
              <p>From planning to finishing, we deliver end-to-end construction services with unmatched quality</p>
            </div>
          </ScrollReveal>
          <div className="services-grid__items">
            {services.map((service, i) => (
              <ScrollReveal key={service.id} delay={i * 100}>
                <ServiceCard
                  title={service.title}
                  description={service.description}
                  icon={service.icon}
                  features={service.features}
                  delay={i * 100}
                />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="services-process section bg-secondary" id="our-process">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="section-subtitle">How We Work</p>
              <h2>Our Process</h2>
              <p>A streamlined approach from concept to completion</p>
            </div>
          </ScrollReveal>
          <div className="services-process__steps">
            {[
              { num: '01', title: 'Consultation', desc: 'We understand your vision, requirements, and budget through detailed discussions.' },
              { num: '02', title: 'Planning & Design', desc: 'Our architects create detailed plans, 3D models, and get regulatory approvals.' },
              { num: '03', title: 'Construction', desc: 'Expert execution with premium materials, regular updates, and quality checks.' },
              { num: '04', title: 'Handover', desc: 'Final inspection, documentation, and a smooth handover of your dream project.' },
            ].map((step, i) => (
              <ScrollReveal key={step.num} delay={i * 150}>
                <div className="services-process__step">
                  <span className="services-process__num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Conversion CTA band */}
      <section className="services-cta section bg-dark" id="services-cta">
        <div className="container">
          <ScrollReveal>
            <div className="services-cta__inner">
              <div>
                <p className="eyebrow eyebrow--on-dark">Not sure where to start?</p>
                <h2>Talk to an engineer, not a salesperson.</h2>
                <p>Tell us what you're planning and we'll point you in the right direction — honestly.</p>
              </div>
              <div className="services-cta__actions">
                <CtaCall withLabel id="services-call-btn" />
                <Link to="/contact" className="cta-ghost cta-ghost--on-dark" id="services-contact-btn">
                  Request a callback <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
