import { useEffect } from 'react';
import type React from 'react';

const REVEAL_SELECTOR = [
  'section',
  '.zp-section-compact',
  '.zp-card-interactive',
  '.zp-card-subtle',
  '.zp-product-card',
  '.zp-pli-wrapper',
  '.zp-faq-item',
  '.zp-prefooter-card',
  '.zp-policy-section-block',
].join(', ');

/**
 * Single centralized scroll-reveal observer for all public routes.
 * Progressively enhances below-the-fold sections & async-loaded cards with GPU-smooth fade+glide transitions.
 */
export const useGlobalScrollReveal = (
  routeKey: string,
  containerRef: React.RefObject<HTMLElement | null>
) => {
  useEffect(() => {
    const rootEl = containerRef.current;
    if (!rootEl || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const revealElement = (el: HTMLElement) => {
      if (el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');
      // Clear stagger delay after transition settles so hover transitions stay instant
      window.setTimeout(() => {
        el.style.transitionDelay = '';
      }, 750);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.98) {
            const target = entry.target as HTMLElement;
            revealElement(target);
            observer.unobserve(target);
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: '20px 0px -36px 0px',
      }
    );

    const registerNodes = () => {
      const candidates = rootEl.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
      const vh = window.innerHeight || 800;

      candidates.forEach((el, idx) => {
        // Never hide modals, sticky containers, policy body wrappers, or first hero block
        if (
          el.dataset.zpSrBound === '1' ||
          el.closest('[role="dialog"]') ||
          el.closest('.zp-va-modal-root') ||
          el.classList.contains('zp-policy-body-section') ||
          el.classList.contains('zp-policy-hero')
        ) {
          return;
        }

        el.dataset.zpSrBound = '1';

        const rect = el.getBoundingClientRect();
        const isFirstHero =
          el.tagName === 'SECTION' &&
          rect.top <= 240 &&
          (el === rootEl.querySelector('section') || el.className.includes('hero'));

        // Keep initial hero & above-fold viewport visible immediately; reveal scrolled blocks smoothly
        if (isFirstHero || rect.top < vh * 0.85) {
          el.classList.add('zp-sr-item', 'is-revealed');
          return;
        }

        // Apply clean stagger for grid cards & list items
        const isCard =
          el.classList.contains('zp-product-card') ||
          el.classList.contains('zp-pli-wrapper') ||
          el.classList.contains('zp-card-interactive') ||
          el.classList.contains('zp-card-subtle') ||
          el.classList.contains('zp-faq-item');

        if (isCard) {
          const siblingIndex = el.parentElement
            ? Array.from(el.parentElement.children).indexOf(el)
            : idx;
          const delayMs = Math.min(Math.max(siblingIndex, 0) % 5, 4) * 65;
          if (delayMs > 0) {
            el.style.transitionDelay = `${delayMs}ms`;
          }
        }

        el.classList.add('zp-sr-item');
        observer.observe(el);
      });
    };

    // Register initially rendered sections cleanly on next frame
    const rafId = window.requestAnimationFrame(registerNodes);

    // Watch async API-hydrated lists/cards (products, categories, jobs) cleanly with debounce
    let debounceTimer: number | null = null;
    const mutationObserver = new MutationObserver(() => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(registerNodes, 60);
    });

    mutationObserver.observe(rootEl, { childList: true, subtree: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [routeKey, containerRef]);
};
