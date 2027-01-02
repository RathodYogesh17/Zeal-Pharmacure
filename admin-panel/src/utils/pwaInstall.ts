import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __zpAdminDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((cb) => cb());
};

const getActivePrompt = (): BeforeInstallPromptEvent | null => {
  if (typeof window === 'undefined') return null;
  return window.__zpAdminDeferredPrompt || null;
};

export const isAdminStandaloneMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
};

export const isAdminIosDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

const syncAdminStandaloneClass = (): void => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('zp-admin-standalone', isAdminStandaloneMode());
};

if (typeof window !== 'undefined') {
  syncAdminStandaloneClass();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__zpAdminDeferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('zp-admin-pwa-ready', notifyListeners);

  window.addEventListener('appinstalled', () => {
    window.__zpAdminDeferredPrompt = null;
    syncAdminStandaloneClass();
    notifyListeners();
  });
}

export const registerAdminPwaServiceWorker = (): void => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
};

export const useAdminNetworkStatus = (): boolean => {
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

export const useAdminPwaInstall = () => {
  const [hasPrompt, setHasPrompt] = useState<boolean>(() => Boolean(getActivePrompt()));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isAdminStandaloneMode());

  useEffect(() => {
    const sync = () => {
      setHasPrompt(Boolean(getActivePrompt()));
      setIsInstalled(isAdminStandaloneMode());
      syncAdminStandaloneClass();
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
      window.__zpAdminDeferredPrompt = null;
      notifyListeners();
      return outcome === 'accepted' ? 'installed' : 'dismissed';
    } catch {
      return 'unavailable';
    }
  };

  const canShowIosGuide = !isInstalled && isAdminIosDevice();

  return {
    canPromptNative: hasPrompt && !isInstalled,
    canShowIosGuide,
    canInstallOrGuide: !isInstalled && (hasPrompt || canShowIosGuide),
    isInstalled,
    promptInstall,
  };
};
