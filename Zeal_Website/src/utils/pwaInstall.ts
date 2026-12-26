import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'zeal_pwa_install_dismissed_at';
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstallHelpOpen = false;
const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((cb) => cb());
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    sharedInstallHelpOpen = false;
    notifyListeners();
  });
}

export const registerPwaServiceWorker = (): void => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
};

const isStandaloneMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
};

export const detectIosSafari = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iphone|ipad|ipod/i.test(ua);
  const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
  return isIos && isSafari;
};

const readDismissedRecently = (): boolean => {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_TTL_MS;
  } catch {
    return false;
  }
};

export const openInstallHelpModal = () => {
  sharedInstallHelpOpen = true;
  notifyListeners();
};

export const closeInstallHelpModal = () => {
  sharedInstallHelpOpen = false;
  notifyListeners();
};

export const usePwaInstall = () => {
  const [hasPrompt, setHasPrompt] = useState<boolean>(() => Boolean(deferredInstallPrompt));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissedRecently());
  const [isInstallHelpOpen, setIsInstallHelpOpen] = useState<boolean>(() => sharedInstallHelpOpen);

  useEffect(() => {
    const sync = () => {
      setHasPrompt(Boolean(deferredInstallPrompt));
      setIsInstalled(isStandaloneMode());
      setIsInstallHelpOpen(sharedInstallHelpOpen);
    };
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredInstallPrompt) {
      openInstallHelpModal();
      return false;
    }
    try {
      await deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      notifyListeners();
      return outcome === 'accepted';
    } catch {
      openInstallHelpModal();
      return false;
    }
  };

  const dismissFloatingPrompt = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage failures
    }
  };

  const isIosSafari = detectIosSafari();
  const canPromptNative = hasPrompt && !isInstalled;
  const showFloatingPrompt = !isInstalled && !dismissed;

  return {
    canPromptNative,
    isIosSafari: isIosSafari && !isInstalled,
    isInstalled,
    showFloatingPrompt,
    isInstallHelpOpen,
    promptInstall,
    dismissFloatingPrompt,
    closeInstallHelpModal,
  };
};
