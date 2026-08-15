import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, ShieldCheck, Hammer, Handshake, Phone } from 'lucide-react';
import { company } from '../../data/company';
import { projects, getProjectThumbnail } from '../../data/projects';
import StatCard from '../../components/StatCard/StatCard';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import TrustStrip from '../../components/TrustStrip/TrustStrip';
import MaterialSpecs from '../../components/MaterialSpecs/MaterialSpecs';
import Testimonials from '../../components/Testimonials/Testimonials';
import LeadForm from '../../components/LeadForm/LeadForm';
import heroImg from '../../assets/hero.png';
import './Home.css';

export default function Home() {
  // Lead the homepage with our strongest visuals: projects that actually have
  // photography, with the ones you can still buy into shown first.
  const statusRank = { 'available': 0, 'upcoming': 1, 'sold-out': 2 } as const;
  const featuredProjects = [...projects]
    .sort((a, b) => {
      const photo = Number(!!getProjectThumbnail(b)) - Number(!!getProjectThumbnail(a));
      return photo !== 0 ? photo : statusRank[a.status] - statusRank[b.status];
    })
    .slice(0, 3);

  return (
    <div className="home" id="home-page">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="hero" id="hero-section">
        <div className="hero__media">
          {/* Above the fold — load eagerly at high priority, never lazily */}
          <img
            src={heroImg}
            alt="A Sri Gowralaya residence"
            className="hero__img"
            fetchPriority="high"
            decoding="async"
          />
          <div className="hero__scrim" />
        </div>
        <div className="hero__content container">
          <div className="hero__text">
            <p className="eyebrow eyebrow--on-dark">{company.shortName} · Since 1995</p>
            <h1 className="hero__title">
              Homes built to live in<br />
              <span className="hero__title-accent">for generations.</span>
            </h1>
            <p className="hero__lede">
              Premium residences across Chennai, crafted by an engineer-led team that
              treats every brick as if it were our own home.
            </p>
            <div className="hero__actions">
              <CtaCall withLabel id="hero-call-btn" />
              <a href="#book" className="cta-ghost cta-ghost--on-dark" id="hero-sitevisit-btn">
                <CalendarCheck size={18} />
                Schedule a Site Visit
              </a>
            </div>
            <Link to="/projects" className="hero__link" id="hero-projects-btn">
              Explore our projects <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Approvals / trust strip (renders only when data exists) ── */}
      {company.approvals.length > 0 && (
        <section className="home-trust" id="home-trust">
          <div className="container">
            <p className="home-trust__label">Trusted &amp; approved</p>
            <TrustStrip items={company.approvals} />
          </div>
        </section>
      )}

      {/* ── Stats ────────────────────────────────────────── */}
      <section className="home-stats" id="stats-section">
        <div className="container">
          <div className="home-stats__grid">
            {company.stats.map((stat, i) => (
              <StatCard key={stat.label} value={stat.value} label={stat.label} icon={stat.icon} delay={i * 150} />
            ))}
          </div>
        </div>
      </section>

      {/* ── About preview (editorial, asymmetric) ────────── */}
      <section className="home-about section bg-secondary" id="about-preview">
        <div className="container">
          <div className="home-about__grid">
            <ScrollReveal className="home-about__media">
              <div className="photo-frame photo-frame--accent">
                <img src={company.owner.sgimage} alt={company.owner.name} />
                <div className="photo-frame__caption">
                  <h4>{company.owner.name}</h4>
                  <p>{company.owner.title}</p>
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal className="home-about__text" delay={100}>
              <p className="eyebrow">Who we are</p>
              <h2>Three decades of building trust, one family at a time.</h2>
              <div className="gold-line" style={{ margin: '18px 0 24px' }} />
              <p>{company.aboutDescription[0]}</p>
              <p style={{ marginTop: '16px' }}>{company.aboutDescription[1]}</p>
              <div className="home-about__actions">
                <Link to="/about" className="home-about__link" id="about-preview-link">
                  More about us <ArrowRight size={16} />
                </Link>
                <CtaCall id="about-call-btn" />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Built to last (quality + materials) ──────────── */}
      <section className="home-quality section" id="quality-section">
        <div className="container">
          <div className="home-quality__grid">
            <ScrollReveal className="home-quality__intro">
              <p className="eyebrow">Built to last</p>
              <h2>Quality you can stand on.</h2>
              <div className="gold-line" style={{ margin: '18px 0 22px' }} />
              <p>
                From the foundation up, every Sri Gowralaya home is engineered for strength,
                comfort and longevity. We don't cut corners where it counts — and we're happy
                to walk you through exactly how your home is built.
              </p>
              <div className="home-quality__cta">
                <CtaCall withLabel id="quality-call-btn" />
              </div>
            </ScrollReveal>
            <ScrollReveal className="home-quality__specs" delay={100}>
              {company.materials.length > 0 ? (
                <MaterialSpecs items={company.materials} />
              ) : (
                <ul className="home-quality__points">
                  <li><ShieldCheck size={20} /> Engineer-supervised construction at every stage</li>
                  <li><Hammer size={20} /> Premium, carefully sourced building materials</li>
                  <li><Handshake size={20} /> Transparent timelines and honest pricing</li>
                </ul>
              )}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Featured projects (staggered, editorial) ─────── */}
      <section className="home-projects section bg-secondary" id="featured-projects">
        <div className="container">
          <ScrollReveal>
            <div className="section-header section-header--left">
              <p className="eyebrow">Our portfolio</p>
              <h2>Featured Projects</h2>
              <p>A look at the homes and communities we're building right now.</p>
            </div>
          </ScrollReveal>
          <div className="home-projects__grid">
            {featuredProjects.map((project, i) => (
              <ScrollReveal key={project.id} delay={i * 100} className={`home-projects__cell home-projects__cell--${i}`}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal>
            <div className="home-projects__more">
              <Link to="/projects" className="cta-ghost" id="view-all-projects">
                View all projects <ArrowRight size={18} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── Testimonials (renders only when data exists) ─── */}
      <Testimonials items={company.testimonials} />

      {/* ── Lead-capture band ────────────────────────────── */}
      <section className="home-book section" id="book">
        <div className="container">
          <div className="home-book__grid">
            <ScrollReveal className="home-book__text">
              <p className="eyebrow">Take the next step</p>
              <h2>Book a site visit — see it for yourself.</h2>
              <div className="gold-line" style={{ margin: '18px 0 22px' }} />
              <p>
                Walk the site with our team, ask the hard questions, and picture your family
                in the space. Prefer to talk first? Call us — we pick up.
              </p>
              <a href={`tel:${company.phone}`} className="home-book__phone" id="book-phone">
                <Phone size={20} /> {company.phone}
              </a>
            </ScrollReveal>
            <ScrollReveal className="home-book__form" delay={100}>
              <LeadForm
                variant="compact"
                title="Schedule a Site Visit"
                subtitle="Leave your details and we'll arrange a convenient time."
                defaultMessage="I'd like to schedule a site visit."
                id="home-lead-form"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────── */}
      <section className="home-cta section bg-dark" id="cta-section">
        <div className="container">
          <ScrollReveal>
            <div className="home-cta__content">
              <p className="eyebrow eyebrow--on-dark eyebrow--center">Let's talk</p>
              <h2>Ready to find your next home?</h2>
              <p>Speak to our team today — no pressure, just honest answers.</p>
              <div className="home-cta__actions">
                <CtaCall withLabel className="home-cta__call" id="final-call-btn" />
                <Link to="/contact" className="cta-ghost cta-ghost--on-dark" id="final-contact-btn">
                  Get in touch <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
