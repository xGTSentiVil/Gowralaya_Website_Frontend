import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { company } from '../../data/company';
import LeadForm from '../../components/LeadForm/LeadForm';
import SocialIcons from '../../components/SocialIcons/SocialIcons';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import { useWhatsappLink } from '../../hooks/useWhatsappLink';
import './Contact.css';

export default function Contact() {
  const whatsappUrl = useWhatsappLink('Hello, I am interested in your construction services.');

  return (
    <div className="contact-page" id="contact-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">Reach Out</p>
          <h1>Contact Us</h1>
          <p className="page-hero__tagline">We'd love to hear from you</p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="contact-content section">
        <div className="container">
          <div className="contact-grid">
            {/* Left - Info */}
            <div className="contact-info">
              <ScrollReveal>
                <h2>Get In Touch</h2>
                <div className="gold-line" style={{ margin: '12px 0 24px' }} />
                <p className="contact-info__intro">
                  Have a project in mind? We're here to help you bring your vision to life. 
                  Reach out to us through any of the channels below, or fill in the contact form.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={100}>
                <div className="contact-info__cards">
                  <a href={`tel:${company.phone}`} className="contact-info__card contact-info__card--primary" id="contact-phone">
                    <div className="contact-info__card-icon">
                      <Phone size={22} />
                    </div>
                    <div>
                      <h4>Call Us Now</h4>
                      <p>{company.phone}</p>
                    </div>
                  </a>

                  <a href={`tel:${company.phoneSecondary}`} className="contact-info__card" id="contact-phone-alt">
                    <div className="contact-info__card-icon">
                      <Phone size={22} />
                    </div>
                    <div>
                      <h4>Alternate Number</h4>
                      <p>{company.phoneSecondary}</p>
                    </div>
                  </a>

                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="contact-info__card contact-info__card--whatsapp" id="contact-whatsapp">
                    <div className="contact-info__card-icon contact-info__card-icon--whatsapp">
                      <MessageCircle size={22} />
                    </div>
                    <div>
                      <h4>WhatsApp</h4>
                      <p>Chat with us directly</p>
                    </div>
                  </a>

                  <a href={`mailto:${company.email}`} className="contact-info__card" id="contact-email">
                    <div className="contact-info__card-icon">
                      <Mail size={22} />
                    </div>
                    <div>
                      <h4>Email Us</h4>
                      <p>{company.email}</p>
                    </div>
                  </a>

                  <div className="contact-info__card">
                    <div className="contact-info__card-icon">
                      <MapPin size={22} />
                    </div>
                    <div>
                      <h4>Visit Us</h4>
                      <p>{company.address}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={200}>
                <div className="contact-info__social">
                  <h4>Follow Us</h4>
                  <SocialIcons variant="large" showEmail={false} />
                </div>
              </ScrollReveal>
            </div>

            {/* Right - Form */}
            <div className="contact-form-wrapper">
              <ScrollReveal>
                <div className="contact-form-card">
                  <LeadForm
                    variant="full"
                    title="Send Us a Message"
                    subtitle="Fill in your details and we'll get back to you via WhatsApp."
                    id="contact-lead-form"
                  />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="contact-map" id="contact-map">
        <ScrollReveal>
          <div className="container">
            <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Our Location</h2>
          </div>
          <iframe
            src={company.mapEmbedUrl}
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Office Location"
          />
        </ScrollReveal>
      </section>
    </div>
  );
}
