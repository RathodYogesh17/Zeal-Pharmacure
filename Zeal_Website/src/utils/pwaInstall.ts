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

const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((cb) => cb());
};

const getActivePrompt = (): BeforeInstallPromptEvent | null => {
  if (typeof window === 'undefined') return null;
  return window.__zpDeferredPrompt || null;
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__zpDeferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('zp-pwa-prompt-ready', notifyListeners);

  window.addEventListener('appinstalled', () => {
    window.__zpDeferredPrompt = null;
    notifyListeners();
  });
}

export const registerPwaServiceWorker = (): void => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
};

const isStandaloneMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
};

export const usePwaInstall = () => {
  const [hasPrompt, setHasPrompt] = useState<boolean>(() => Boolean(getActivePrompt()));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());

  useEffect(() => {
    const sync = () => {
      setHasPrompt(Boolean(getActivePrompt()));
      setIsInstalled(isStandaloneMode());
    };
    sync();
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const promptInstall = async (): Promise<'installed' | 'dismissed' | 'unavailable'> => {
    let promptEvent = getActivePrompt();

    // If SW just finished activating, give Chrome a brief tick for beforeinstallprompt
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

  return {
    canPromptNative: hasPrompt && !isInstalled,
    isInstalled,
    promptInstall,
  };
};
