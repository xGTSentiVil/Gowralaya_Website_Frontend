import { Link } from 'react-router-dom';
import { Phone, ArrowRight, ChevronDown } from 'lucide-react';
import { company } from '../../data/company';
import { projects } from '../../data/projects';
import StatCard from '../../components/StatCard/StatCard';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import SocialIcons from '../../components/SocialIcons/SocialIcons';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import './Home.css';

export default function Home() {
  const featuredProjects = projects.slice(0, 3);

  return (
    <div className="home" id="home-page">
      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero__bg">
          <div className="hero__bg-overlay" />
        </div>
        <div className="hero__content container">
          <div className="hero__text">
            <p className="hero__subtitle">{company.tagline}</p>
            <h1 className="hero__title">
              SRI GOWRALAYA<br />
              <span className="hero__title-highlight">BUILDERS & PROMOTERS</span>
            </h1>
            <p className="hero__tagline">{company.heroTagline}</p>
            <div className="hero__actions">
              <a href={`tel:${company.phone}`} className="hero__btn hero__btn--primary" id="hero-call-btn">
                <Phone size={18} />
                Call Us Now
              </a>
              <Link to="/projects" className="hero__btn hero__btn--secondary" id="hero-projects-btn">
                Our Projects
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hero__social">
              <SocialIcons variant="light" />
            </div>
          </div>
        </div>
        <div className="hero__scroll">
          <ChevronDown size={24} />
        </div>
      </section>

      {/* Stats Section */}
      <section className="home-stats section" id="stats-section">
        <div className="container">
          <div className="home-stats__grid">
            {company.stats.map((stat, i) => (
              <StatCard
                key={stat.label}
                value={stat.value}
                label={stat.label}
                icon={stat.icon}
                delay={i * 150}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="home-about section bg-secondary" id="about-preview">
        <div className="container">
          <ScrollReveal>
            <div className="home-about__content">
              <div className="home-about__text">
                <p className="section-subtitle">Who We Are</p>
                <h2>Building Trust Since 1995</h2>
                <div className="gold-line" style={{ margin: '16px 0 24px' }} />
                <p>{company.aboutDescription[0]}</p>
                <p style={{ marginTop: '16px' }}>{company.aboutDescription[1]}</p>
                <Link to="/about" className="home-about__link" id="about-preview-link">
                  Learn More About Us
                  <ArrowRight size={16} />
                </Link>
              </div>
              <div className="home-about__image">
                <div className="home-about__image-placeholder">
                  <img src={company.owner.sgimage} alt={company.owner.name} />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="home-projects section" id="featured-projects">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="section-subtitle">Our Portfolio</p>
              <h2>Featured Projects</h2>
              <p>Explore some of our finest constructions</p>
            </div>
          </ScrollReveal>
          <div className="home-projects__grid">
            {featuredProjects.map((project, i) => (
              <ScrollReveal key={project.id} delay={i * 100}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal>
            <div className="home-projects__cta">
              <Link to="/projects" className="home-projects__btn" id="view-all-projects">
                View All Projects
                <ArrowRight size={18} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-cta section bg-dark" id="cta-section">
        <div className="container">
          <ScrollReveal>
            <div className="home-cta__content">
              <h2>Ready to Build Your Dream?</h2>
              <p>Let's discuss your project and turn your vision into reality.</p>
              <div className="home-cta__actions">
                <a href={`tel:${company.phone}`} className="home-cta__btn home-cta__btn--gold">
                  <Phone size={18} />
                  {company.phone}
                </a>
                <Link to="/contact" className="home-cta__btn home-cta__btn--outline">
                  Get In Touch
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
