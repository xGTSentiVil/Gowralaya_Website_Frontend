import type { FormEvent } from 'react';
import { useState } from 'react';
import { Send, CheckCircle, MessageCircle } from 'lucide-react';
import { company, API_BASE_URL } from '../../data/company';
import './ContactForm.css';

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setStatus('success');
      setFormData({ name: '', phone: '', message: '' });

      // Redirect to WhatsApp if URL is provided
      if (data.whatsappUrl) {
        setTimeout(() => {
          window.open(data.whatsappUrl, '_blank');
        }, 1500);
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send message');
      // Fallback: open WhatsApp directly
      const encodedMsg = encodeURIComponent(
        `Hello, I'm ${formData.name}.\n\nPhone: ${formData.phone}\n\nMessage: ${formData.message}`
      );
      const whatsappUrl = `https://wa.me/${company.whatsappNumber}?text=${encodedMsg}`;
      setTimeout(() => {
        window.open(whatsappUrl, '_blank');
      }, 2000);
    }
  };

  if (status === 'success') {
    return (
      <div className="contact-form__success" id="contact-success">
        <CheckCircle size={48} />
        <h3>Message Sent!</h3>
        <p>Thank you for reaching out. We'll get back to you shortly.</p>
        <p className="contact-form__whatsapp-note">
          <MessageCircle size={16} />
          Redirecting to WhatsApp...
        </p>
        <button onClick={() => setStatus('idle')} className="contact-form__btn contact-form__btn--outline">
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} id="contact-form">
      <div className="contact-form__group">
        <label htmlFor="contact-name">Your Name</label>
        <input
          id="contact-name"
          type="text"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div className="contact-form__group">
        <label htmlFor="contact-phone">Phone Number</label>
        <input
          id="contact-phone"
          type="tel"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
      </div>

      <div className="contact-form__group">
        <label htmlFor="contact-message">Your Message</label>
        <textarea
          id="contact-message"
          placeholder="How can we help you?"
          rows={5}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          required
        />
      </div>

      {status === 'error' && (
        <div className="contact-form__error">
          <p>{errorMsg}</p>
          <p className="contact-form__fallback">Don't worry — we're opening WhatsApp for you...</p>
        </div>
      )}

      <button
        type="submit"
        className="contact-form__btn"
        disabled={status === 'sending'}
        id="contact-submit"
      >
        {status === 'sending' ? (
          <>Sending...</>
        ) : (
          <>
            <Send size={18} />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
