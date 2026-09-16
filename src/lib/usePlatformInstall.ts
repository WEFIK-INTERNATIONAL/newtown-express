'use client';

import { useSyncExternalStore, useCallback } from 'react';
import { useIsMounted } from '@/lib/useIsMounted';

export type InstallPlatformState =
  | 'twa'         // State 1: installed Android TWA (Trusted Web Activity)
  | 'standalone'  // State 2: installed iOS or Desktop standalone PWA
  | 'browser';    // State 3: regular browser tab

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface InstallStoreState {
  platformState: InstallPlatformState;
  canNativePrompt: boolean;
  isDismissed: boolean;
}

// Module-level in-memory state:
// Persists across client-side SPA navigation within the same session,
// but automatically resets on every genuine page reload/refresh.
let sessionNudgeDismissed = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function detectPlatformState(): InstallPlatformState {
  if (typeof window === 'undefined') return 'browser';

  const isTwa =
    typeof document !== 'undefined' &&
    typeof document.referrer === 'string' &&
    document.referrer.startsWith('android-app://');

  if (isTwa) return 'twa';

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;

  if (isStandalone) return 'standalone';

  return 'browser';
}

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
}

// Global browser listeners attached once
if (typeof window !== 'undefined') {
  // Clean up deprecated 3-day localStorage cooldown keys from previous builds
  try {
    window.localStorage.removeItem('ntx_install_nudge_dismissed_at');
    window.localStorage.removeItem('pwa_install_dismissed_at');
  } catch {}

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

let cachedSnapshot: InstallStoreState | null = null;

function getSnapshot(): InstallStoreState {
  const platformState = detectPlatformState();
  const canNativePrompt = Boolean(deferredPrompt);
  const isDismissed = sessionNudgeDismissed;

  if (
    !cachedSnapshot ||
    cachedSnapshot.platformState !== platformState ||
    cachedSnapshot.canNativePrompt !== canNativePrompt ||
    cachedSnapshot.isDismissed !== isDismissed
  ) {
    cachedSnapshot = {
      platformState,
      canNativePrompt,
      isDismissed,
    };
  }
  return cachedSnapshot;
}

const SERVER_SNAPSHOT: InstallStoreState = {
  platformState: 'browser',
  canNativePrompt: false,
  isDismissed: false,
};

function getServerSnapshot(): InstallStoreState {
  return SERVER_SNAPSHOT;
}

export function usePlatformInstall() {
  const mounted = useIsMounted();
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const dismissNudge = useCallback(() => {
    sessionNudgeDismissed = true;
    notifyListeners();
  }, []);

  const triggerNativePrompt = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) {
      return false;
    }
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      notifyListeners();
      return choice.outcome === 'accepted';
    } catch {
      deferredPrompt = null;
      notifyListeners();
      return false;
    }
  }, []);

  const isInstalled = store.platformState === 'twa' || store.platformState === 'standalone';

  return {
    mounted,
    platformState: store.platformState,
    isInstalled,
    isTwa: store.platformState === 'twa',
    isStandalone: store.platformState === 'standalone',
    isBrowser: store.platformState === 'browser',
    canNativePrompt: store.canNativePrompt,
    isDismissed: store.isDismissed,
    dismissNudge,
    triggerNativePrompt,
  };
}
