import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __zpDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

const INSTALL_BANNER_DISMISS_KEY = 'zp_pwa_banner_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((cb) => cb());
};

const getActivePrompt = (): BeforeInstallPromptEvent | null => {
  if (typeof window === 'undefined') return null;
  return window.__zpDeferredPrompt || null;
};

export const isStandaloneMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
};

export const isIosDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

export const readInstallBannerDismissed = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(INSTALL_BANNER_DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
};

export const markInstallBannerDismissed = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(INSTALL_BANNER_DISMISS_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
};

const syncStandaloneClass = (): void => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('zp-standalone-app', isStandaloneMode());
};

if (typeof window !== 'undefined') {
  syncStandaloneClass();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__zpDeferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('zp-pwa-prompt-ready', notifyListeners);

  window.addEventListener('appinstalled', () => {
    window.__zpDeferredPrompt = null;
    syncStandaloneClass();
    notifyListeners();
  });
}

export const registerPwaServiceWorker = (): void => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
};

export const useNetworkStatus = (): boolean => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
};

export const usePwaInstall = () => {
  const [hasPrompt, setHasPrompt] = useState<boolean>(() => Boolean(getActivePrompt()));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());

  useEffect(() => {
    const sync = () => {
      setHasPrompt(Boolean(getActivePrompt()));
      setIsInstalled(isStandaloneMode());
      syncStandaloneClass();
    };
    sync();
    listeners.add(sync);

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    mediaQuery?.addEventListener?.('change', sync);

    return () => {
      listeners.delete(sync);
      mediaQuery?.removeEventListener?.('change', sync);
    };
  }, []);

  const promptInstall = async (): Promise<'installed' | 'dismissed' | 'unavailable'> => {
    let promptEvent = getActivePrompt();

    if (!promptEvent && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      await Promise.race([
        navigator.serviceWorker.ready.then(() => undefined).catch(() => undefined),
        new Promise<void>((resolve) => window.setTimeout(resolve, 450)),
      ]);
      promptEvent = getActivePrompt();
    }

    if (!promptEvent) {
      return 'unavailable';
    }

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      window.__zpDeferredPrompt = null;
      notifyListeners();
      return outcome === 'accepted' ? 'installed' : 'dismissed';
    } catch {
      return 'unavailable';
    }
  };

  const canShowIosGuide = !isInstalled && isIosDevice();

  return {
    canPromptNative: hasPrompt && !isInstalled,
    canShowIosGuide,
    canInstallOrGuide: !isInstalled && (hasPrompt || canShowIosGuide),
    isInstalled,
    promptInstall,
  };
};
