import { useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { company } from '../data/company';
import { adLandingPath, whatsappMessage } from '../lib/adVisit';

const noSubscribe = () => () => {};

/**
 * A wa.me link whose opening message says so when the visitor came from a
 * Google ad (see lib/adVisit.ts).
 *
 * The server (prerender) and the first client render both use the plain
 * message, so hydration matches; the ad wording is applied straight after.
 */
export function useWhatsappLink(fallbackMessage: string = company.whatsappDefaultMsg): string {
  const { pathname } = useLocation();
  const adLanding = useSyncExternalStore(noSubscribe, adLandingPath, () => null);
  const text = whatsappMessage(pathname, adLanding, fallbackMessage);
  return `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
