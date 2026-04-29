import { company } from '../../data/company';
import StatCard from '../../components/StatCard/StatCard';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import './About.css';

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
          <ScrollReveal>
            <div className="about-content__grid">
              <div className="about-content__text">
                <p className="section-subtitle">Who We Are</p>
                <h2>29+ Years of Building Excellence</h2>
                <div className="gold-line" style={{ margin: '16px 0 28px' }} />
                {company.aboutDescription.map((para, i) => (
                  <p key={i} className="about-content__para">{para}</p>
                ))}
              </div>
              <div className="about-content__owner">
                <div className="about-content__owner-image">
                  <div className="about-content__owner-placeholder">
                    <img src={company.owner.image} alt={company.owner.name} />
                  </div>
                </div>
                <div className="about-content__owner-info">
                  <h3>{company.owner.name}</h3>
                  <p>{company.owner.title}</p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Stats Section */}
      <section className="about-stats section bg-dark" id="about-stats">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="section-subtitle">Our Achievements</p>
              <h2>Numbers That Speak</h2>
              <p>A legacy of trust and excellence</p>
            </div>
          </ScrollReveal>
          <div className="about-stats__grid">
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

      {/* Values Section */}
      <section className="about-values section">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <p className="section-subtitle">Why Choose Us</p>
              <h2>Our Core Values</h2>
            </div>
          </ScrollReveal>
          <div className="about-values__grid">
            {[
              { icon: '🏆', title: 'Quality First', desc: 'We never compromise on the quality of materials or workmanship. Every project is built to last generations.' },
              { icon: '🤝', title: 'Transparency', desc: 'Open communication, honest pricing, and clear timelines. We believe trust is the foundation of every great partnership.' },
              { icon: '⏰', title: 'Timely Delivery', desc: 'We respect your time. Our projects are planned meticulously to ensure on-time delivery without cutting corners.' },
              { icon: '💡', title: 'Innovation', desc: 'We embrace modern construction techniques and sustainable practices to build smarter, better, and greener.' },
            ].map((value, i) => (
              <ScrollReveal key={value.title} delay={i * 100}>
                <div className="about-values__card">
                  <span className="about-values__icon">{value.icon}</span>
                  <h3>{value.title}</h3>
                  <p>{value.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
