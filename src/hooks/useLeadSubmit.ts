import { useState } from 'react';
import { company, API_BASE_URL } from '../data/company';
import { markLeadSubmitted } from '../lib/leadCapture';
import { track } from '../lib/analytics';

export interface LeadData {
  name: string;
  phone: string;
  message: string;
}

export type LeadStatus = 'idle' | 'sending' | 'success' | 'error';

/**
 * Shared lead-capture submit logic used by every form on the site
 * (full contact form + compact inline/sidebar lead forms).
 *
 * Posts to `${API_BASE_URL}/api/contact`; on any failure it falls back to
 * opening WhatsApp with the lead details pre-filled, so a lead is never lost.
 */
export function useLeadSubmit() {
  const [status, setStatus] = useState<LeadStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const reset = () => {
    setStatus('idle');
    setErrorMsg('');
  };

  const buildWhatsappUrl = (data: LeadData) => {
    const body = [
      `Hello, I'm ${data.name || 'a prospective buyer'}.`,
      data.phone ? `Phone: ${data.phone}` : '',
      data.message ? `Message: ${data.message}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    return `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(body)}`;
  };

  const submit = async (data: LeadData) => {
    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Something went wrong');

      setStatus('success');
      track('lead_submit', { source: 'form', delivered: true });
      // This visitor has now enquired — suppresses the lead popup for good.
      markLeadSubmitted();
      const url = payload.whatsappUrl || buildWhatsappUrl(data);
      setTimeout(() => window.open(url, '_blank'), 1500);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send message');
      // Still a lead: they filled the form and are handed to WhatsApp below. Counting
      // only API successes would miss every enquiry made while the API is down.
      track('lead_submit', { source: 'form', delivered: false });
      // They still filled the form and we still hand off to WhatsApp, so treat
      // it as an enquiry — never re-prompt someone who has already reached out.
      markLeadSubmitted();
      // Fallback: open WhatsApp directly so the lead still reaches the team.
      setTimeout(() => window.open(buildWhatsappUrl(data), '_blank'), 1800);
    }
  };

  return { status, errorMsg, submit, reset };
}
