import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOS: boolean;
  isFileProtocol: boolean;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isAppleMobile = /iphone|ipad|ipod/.test(ua);
  const isIPadOS =
    window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

function detectFileProtocol(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.protocol === 'file:';
}

const state: PWAInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: detectStandalone(),
  isIOS: detectIOS(),
  isFileProtocol: detectFileProtocol(),
};

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

let initialized = false;
function initGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    state.deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    state.isInstalled = true;
    state.deferredPrompt = null;
    notifyListeners();
  });

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  const onDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      state.isInstalled = true;
      state.deferredPrompt = null;
      notifyListeners();
    }
  };
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onDisplayModeChange);
  }
}

initGlobalListeners();

export function usePWAInstall() {
  const [, setVersion] = useState(0);

  useEffect(() => {
    initGlobalListeners();
    const onChange = () => setVersion((v) => v + 1);
    listeners.add(onChange);
    // Sincronizar por si el evento ocurrió justo antes del primer montaje
    onChange();
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const install = useCallback(async () => {
    const promptEvent = state.deferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    state.deferredPrompt = null;
    if (outcome === 'accepted') {
      state.isInstalled = true;
      notifyListeners();
      return true;
    }
    notifyListeners();
    return false;
  }, []);

  return {
    isInstallable: Boolean(state.deferredPrompt) && !state.isInstalled && !state.isFileProtocol,
    isInstalled: state.isInstalled,
    isIOS: state.isIOS,
    isFileProtocol: state.isFileProtocol,
    install,
  };
}
