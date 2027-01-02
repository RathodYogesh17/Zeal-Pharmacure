/**
 * Lightweight, zero-overhead analytics bridge for GA4 & Microsoft Clarity.
 * Loads external trackers ONLY when VITE_GA_MEASUREMENT_ID or VITE_CLARITY_PROJECT_ID
 * environment variables are configured in Vercel / .env.
 */

import { API_BASE } from '../api/apiClient';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const CLARITY_ID = (import.meta.env.VITE_CLARITY_PROJECT_ID || '').trim();

let initialized = false;

const injectScript = (src: string, id: string) => {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

export const initAnalytics = (): void => {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false });
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`, 'zp-ga4-script');
  }

  if (CLARITY_ID) {
    window.clarity =
      window.clarity ||
      function clarity(...args: unknown[]) {
        ((window.clarity as unknown as { q?: unknown[] }).q =
          (window.clarity as unknown as { q?: unknown[] }).q || []).push(args);
      };
    injectScript(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`, 'zp-clarity-script');
  }
};

const VISITOR_STORAGE_KEY = 'zp_visitor_id';
let lastTrackedPath = '';
let lastTrackedAt = 0;

const getOrCreateVisitorId = (): string => {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.length >= 12) return existing;
    const nextId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `zp_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(VISITOR_STORAGE_KEY, nextId);
    return nextId;
  } catch {
    return '';
  }
};

export const trackPageView = (path: string): void => {
  if (typeof window === 'undefined') return;

  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    });
  }

  const now = Date.now();
  if (path === lastTrackedPath && now - lastTrackedAt < 1500) return;
  lastTrackedPath = path;
  lastTrackedAt = now;

  const visitorId = getOrCreateVisitorId();
  if (!visitorId) return;

  void fetch(`${API_BASE}/dashboard/visit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, visitorId }),
    keepalive: true,
  }).catch(() => undefined);
};

export const trackConversionEvent = (
  eventName: string,
  params?: Record<string, string | number | boolean>
): void => {
  if (typeof window === 'undefined') return;
  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
  if (CLARITY_ID && typeof window.clarity === 'function') {
    window.clarity('set', eventName, params?.label ? String(params.label) : '1');
  }
};
