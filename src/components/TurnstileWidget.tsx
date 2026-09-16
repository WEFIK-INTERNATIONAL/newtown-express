'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  onExpire?: () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        params: {
          sitekey: string;
          callback: (token: string) => void;
          'error-callback'?: (error: string) => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export function TurnstileWidget({ onVerify, onError, onExpire }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    // If site key is not configured (e.g. local dev / test), notify caller with mock token
    if (!siteKey) {
      onVerify('bypassed-dev-token');
      return;
    }

    if (window.turnstile && scriptLoaded && containerRef.current && !widgetIdRef.current) {
      try {
        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          size: 'flexible',
          callback: (token: string) => {
            onVerify(token);
          },
          'error-callback': (err: string) => {
            onError?.(err);
          },
          'expired-callback': () => {
            onExpire?.();
          },
        });
        widgetIdRef.current = id;
      } catch (err) {
        console.warn('[TURNSTILE] Failed to render widget:', err);
      }
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup error
        }
        widgetIdRef.current = null;
      }
    };
  }, [scriptLoaded, siteKey, onVerify, onError, onExpire]);

  // If no site key is configured, return null (transparent pass-through)
  if (!siteKey) {
    return null;
  }

  return (
    <div className="my-2 flex justify-center min-h-[65px] items-center">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onLoad={() => setScriptLoaded(true)}
      />
      <div ref={containerRef} className="cf-turnstile" />
    </div>
  );
}
