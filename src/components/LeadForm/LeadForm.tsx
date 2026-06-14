import type { FormEvent } from 'react';
import { useState } from 'react';
import { Phone, Send, CheckCircle, MessageCircle } from 'lucide-react';
import { company } from '../../data/company';
import { useLeadSubmit } from '../../hooks/useLeadSubmit';
import './LeadForm.css';

interface LeadFormProps {
  /** 'compact' = inline/sidebar (name + phone, optional note); 'full' = Contact page (adds message). */
  variant?: 'compact' | 'full';
  /** Heading shown above the fields. */
  title?: string;
  /** Sub-line under the heading. */
  subtitle?: string;
  /** Pre-fills the message, e.g. "I'd like to schedule a site visit for <Project>". */
  defaultMessage?: string;
  id?: string;
}

export default function LeadForm({
  variant = 'compact',
  title = 'Request a Callback',
  subtitle = 'Share your details — we usually call back within a few hours.',
  defaultMessage = '',
  id = 'lead-form',
}: LeadFormProps) {
  const [data, setData] = useState({ name: '', phone: '', message: defaultMessage });
  const { status, errorMsg, submit, reset } = useLeadSubmit();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(data);
  };

  if (status === 'success') {
    return (
      <div className="lead-form__success" id={`${id}-success`}>
        <CheckCircle size={44} />
        <h3>Thank you!</h3>
        <p>We've received your details and will reach out shortly.</p>
        <p className="lead-form__wa-note">
          <MessageCircle size={16} /> Opening WhatsApp…
        </p>
        <button
          type="button"
          onClick={() => {
            setData({ name: '', phone: '', message: defaultMessage });
            reset();
          }}
          className="lead-form__resend"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className={`lead-form lead-form--${variant}`} onSubmit={handleSubmit} id={id}>
      {(title || subtitle) && (
        <div className="lead-form__head">
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      )}

      <div className="lead-form__field">
        <label htmlFor={`${id}-name`}>Your Name</label>
        <input
          id={`${id}-name`}
          type="text"
          placeholder="Full name"
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
          required
        />
      </div>

      <div className="lead-form__field">
        <label htmlFor={`${id}-phone`}>Phone Number</label>
        <input
          id={`${id}-phone`}
          type="tel"
          placeholder="10-digit mobile number"
          value={data.phone}
          onChange={(e) => setData({ ...data, phone: e.target.value })}
          required
        />
      </div>

      {variant === 'full' && (
        <div className="lead-form__field">
          <label htmlFor={`${id}-message`}>How can we help?</label>
          <textarea
            id={`${id}-message`}
            rows={4}
            placeholder="Tell us about your requirement"
            value={data.message}
            onChange={(e) => setData({ ...data, message: e.target.value })}
          />
        </div>
      )}

      {status === 'error' && (
        <p className="lead-form__error">
          {errorMsg} — opening WhatsApp for you…
        </p>
      )}

      <button type="submit" className="lead-form__submit" disabled={status === 'sending'} id={`${id}-submit`}>
        {status === 'sending' ? 'Sending…' : (<><Send size={17} /> Submit</>)}
      </button>

      <a href={`tel:${company.phone}`} className="lead-form__call" id={`${id}-call`}>
        <Phone size={16} /> Or call now: {company.phone}
      </a>
    </form>
  );
}
