'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { X, ArrowRight, Download } from 'lucide-react';
import { usePlatformInstall } from '@/lib/usePlatformInstall';

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    mounted,
    isInstalled,
    isDismissed,
    canNativePrompt,
    dismissNudge,
    triggerNativePrompt,
  } = usePlatformInstall();

  const [hasDelayedAppeared, setHasDelayedAppeared] = useState(false);

  // Suppress on download page and staff portals
  const isExcludedRoute =
    pathname === '/get-app' ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/kitchen');

  useEffect(() => {
    if (!mounted || isInstalled || isDismissed || isExcludedRoute) {
      return;
    }

    // Delay slightly after fresh load so page hydrates and renders cleanly
    const timer = setTimeout(() => {
      setHasDelayedAppeared(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [mounted, isInstalled, isDismissed, isExcludedRoute]);

  // If already installed, dismissed this session, on excluded route, or not yet timed:
  if (!mounted || isInstalled || isDismissed || isExcludedRoute || !hasDelayedAppeared) {
    return null;
  }

  const handleActionClick = async (e: React.MouseEvent) => {
    dismissNudge();
    if (canNativePrompt) {
      e.preventDefault();
      const accepted = await triggerNativePrompt();
      if (!accepted) {
        router.push('/get-app');
      }
    }
  };

  return (
    <div
      role="region"
      aria-label="App Installation Prompt"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="tactile-card p-4 bg-white border-2 border-[#111111] shadow-[0_6px_0_#111111] rounded-2xl sm:rounded-3xl">
        <div className="flex items-start gap-3.5">
          {/* App Brand Icon */}
          <div className="w-11 h-11 rounded-2xl bg-[#FFF8F2] border-2 border-[#111111] p-1.5 shrink-0 flex items-center justify-center shadow-xs">
            <Image
              src="/ibarts-logo.png"
              alt="Newtown Express Logo"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>

          {/* Prompt Header & Supporting Text */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#111111] tracking-tight">
                Install Newtown Express
              </h3>
              <button
                type="button"
                onClick={dismissNudge}
                className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center text-stone-500 hover:text-[#111111] hover:bg-stone-100 transition-colors shrink-0"
                aria-label="Dismiss install prompt"
                title="Not now"
              >
                <X className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            <p className="text-xs text-stone-600 font-bold leading-snug mt-1">
              Faster ordering, desk delivery sirens &amp; standalone pantry window.
            </p>

            {/* Action Buttons: Dismiss ("Not now") + Primary Action */}
            <div className="flex items-center justify-end gap-2.5 mt-3 pt-2.5 border-t border-stone-100">
              <button
                type="button"
                onClick={dismissNudge}
                className="px-3 py-1.5 text-xs font-bold text-stone-500 hover:text-[#111111] transition-colors"
              >
                Not now
              </button>

              <Link
                href="/get-app"
                onClick={handleActionClick}
                className="tactile-btn px-3.5 py-1.5 text-xs font-black bg-[#FFD166] hover:bg-[#ffe082] text-[#111111] flex items-center gap-1.5 border border-[#111111] shadow-xs"
              >
                {canNativePrompt ? (
                  <>
                    <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Install</span>
                  </>
                ) : (
                  <>
                    <span>Install App</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
