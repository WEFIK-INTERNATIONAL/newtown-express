import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BackHeader } from '@/components/BackHeader';
import { APP_INFO } from '@/lib/config/appInfo';
import {
  Zap,
  ShieldCheck,
  BellRing,
  Feather,
  Smartphone,
  ExternalLink,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'How Newtown Express Works — Engineering & Architecture',
  description: 'A behind-the-scenes look at the real-time engineering and zero-cost architecture underneath Newtown Express.',
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col transition-colors">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b-2 border-[#111111]/20 px-3 sm:px-4 py-2">
        <div className="max-w-3xl mx-auto">
          <BackHeader
            fallbackHref="/settings/profile"
            title="How Newtown Express Works"
            subtitle="Engineering & Architecture"
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6">
        {/* Hero Card */}
        <div className="tactile-card p-6 sm:p-8 bg-white border-2 border-[#111111] shadow-[0_6px_0_#111111] space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD166] text-[#111111] text-xs font-black border border-[#111111] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
            <span>Architecture Breakdown</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] leading-tight">
            How Newtown Express Works
          </h1>
          <p className="text-sm sm:text-base font-bold text-stone-600 leading-relaxed">
            A behind-the-scenes look at the engineering underneath this app.
          </p>
        </div>

        {/* Section 1: The Problem It Solves */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-[#FF3B30]">
            <HelpCircle className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              The Problem It Solves
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            What started as a paper order sheet and a shouting match across a kitchen window is now a real-time ordering system — built from scratch as an internal pilot, architected to run at zero infrastructure cost.
          </p>
        </div>

        {/* Section 2: Real-Time by Design */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-[#0F766E]">
            <Zap className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              Real-Time by Design
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            Every screen in this app — the kitchen&apos;s order queue, your live order tracker, the office seat map, even menu availability — updates within a fraction of a second across every connected device, with no refresh button anywhere. This isn&apos;t polling or periodic syncing; it&apos;s built on persistent live data streams, so the moment the kitchen accepts your order, your phone knows before you&apos;ve even looked up.
          </p>
        </div>

        {/* Section 3: Nothing Is Trusted Blindly */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-blue-600">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              Nothing Is Trusted Blindly
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            Every meaningful action — placing an order, changing its status, claiming a desk, uploading payment proof — is independently re-verified on the server, never taken at face value from a device. Prices and calorie counts are recalculated from the real menu at the moment of order creation, not trusted from whatever a phone sends. Every account&apos;s permissions are enforced twice: once by what the interface shows, and independently again by the database itself, so what you <em>can</em> do and what you&apos;re <em>allowed</em> to do are never just the same rule enforced once.
          </p>
        </div>

        {/* Section 4: The Alarm That Can't Be Missed */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-amber-700">
            <BellRing className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              The Alarm That Can&apos;t Be Missed
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            When an order lands, the kitchen doesn&apos;t just get a notification — it gets a full-screen, continuously ringing alert that only stops once every waiting order has genuinely been handled, with a live queue underneath it so nothing gets lost during a rush. Getting this right meant working around real constraints most apps never touch: browsers refusing to play audio without a direct tap first, phones aggressively killing background apps to save battery, and keeping a screen awake through nothing but web-standard APIs.
          </p>
        </div>

        {/* Section 5: Built to Run on Nothing */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <Feather className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              Built to Run on Nothing
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            Every piece of this system — the database, the login system, image storage, push notifications, hosting — runs on genuinely free infrastructure, by deliberate design, not as a limitation. That meant solving problems most apps solve by throwing money at them (background job processing, server functions, paid messaging services) using nothing but the free tools already available, engineered carefully enough that the constraint never shows up in what you actually experience using it.
          </p>
        </div>

        {/* Section 6: Installable, Not Just a Website */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-2.5">
          <div className="flex items-center gap-2.5 text-purple-700">
            <Smartphone className="w-5 h-5 stroke-[2.5]" />
            <h2 className="text-base sm:text-lg font-black text-[#111111]">
              Installable, Not Just a Website
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-stone-700 leading-relaxed">
            This runs as a real installable app on your phone — home screen icon, full-screen, works offline for its core shell — updating itself silently in the background every time something changes, with no app store, no update prompts, no waiting for approval.
          </p>
        </div>

        {/* Metadata & Credits Card */}
        <div className="tactile-card p-5 sm:p-6 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold text-stone-700 border-b border-[#111111]/15 pb-3">
            <div>
              <span className="text-[10px] font-black uppercase text-stone-500 block">
                Version
              </span>
              <span className="font-mono text-[#111111] font-black text-sm">
                v{APP_INFO.version}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-stone-500 block">
                Last updated
              </span>
              <span className="text-[#111111] font-black text-sm">
                {APP_INFO.lastUpdated}
              </span>
            </div>
          </div>

          <div className="pt-1 text-xs font-bold text-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Originally architected and built by:</span>
            <Link
              href={APP_INFO.architect.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#111111] text-[#111111] font-black text-xs shadow-xs hover:bg-[#FFD166] active:translate-y-0.5 transition-all w-fit"
            >
              <span>{APP_INFO.architect.name}</span>
              <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
            </Link>
          </div>
        </div>

        {/* SECTION 6: BUILT WITH / UNDER THE HOOD TECH STACK */}
        <div className="tactile-card p-5 sm:p-7 bg-white border-2 border-[#111111] shadow-[0_4px_0_#111111] space-y-4">
          <div className="flex items-center gap-2.5 text-[#111111]">
            <div className="w-8 h-8 rounded-xl bg-[#FFD166] border-2 border-[#111111] flex items-center justify-center text-[#111111] shadow-xs shrink-0">
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#111111]">
                Under the Hood: Built With
              </h2>
              <p className="text-xs font-bold text-stone-500">
                Core technologies powering the zero-cost, high-resilience architecture.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {/* 1. Next.js 14 */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-black text-white flex items-center justify-center text-[10px] font-mono font-bold">N</span>
                  Next.js 14 (App Router)
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-700">
                  Framework & SSR
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Hybrid server components and edge API routes deliver lightning-fast initial renders and secure backend executions without extra server infrastructure.
              </p>
            </div>

            {/* 2. Firebase Firestore */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-amber-500 text-white flex items-center justify-center text-[10px] font-mono font-bold">🔥</span>
                  Firebase Firestore & Auth
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                  Real-time DB & Auth
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Persistent live stream listeners update kitchen queues and seat maps in under a second across every phone with zero polling and zero socket server costs.
              </p>
            </div>

            {/* 3. TypeScript */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-[#3178C6] text-white flex items-center justify-center text-[10px] font-mono font-bold">TS</span>
                  TypeScript
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">
                  End-to-End Safety
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Enforces strict compile-time contracts across order transitions, database models, and defensive input schemas to eliminate runtime production bugs.
              </p>
            </div>

            {/* 4. Upstash Redis */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-red-600 text-white flex items-center justify-center text-[10px] font-mono font-bold">⚡</span>
                  Upstash Redis
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-900 border border-red-200">
                  Rate Limits & Locks
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Serverless HTTP Redis executes sub-millisecond atomic distributed locks preventing duplicate writes, alongside sliding-window IP anomaly rate limiting.
              </p>
            </div>

            {/* 5. Brevo */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-[10px] font-mono font-bold">✉</span>
                  Brevo (Sendinblue)
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Transactional Email
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Dispatches instantaneous 6-digit OTP verification emails via a free tier API with zero card required and high inbox deliverability.
              </p>
            </div>

            {/* 6. Sentry */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-violet-700 text-white flex items-center justify-center text-[10px] font-mono font-bold">S</span>
                  Sentry
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-violet-100 text-violet-900 border border-violet-200">
                  Observability & Breadcrumbs
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Captures full-stack exceptions, React boundary catches, and state transition breadcrumbs with strict automated PII scrubbing (no raw emails or screenshots).
              </p>
            </div>

            {/* 7. Tailwind CSS & Tactile UI */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-cyan-600 text-white flex items-center justify-center text-[10px] font-mono font-bold">🎨</span>
                  Tailwind CSS & Tactile UI
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-900 border border-cyan-200">
                  Utility-First Styling
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Custom neo-brutalist tactile design tokens with zero-runtime CSS footprint, bold contrast borders, interactive micro-states, and dark mode support.
              </p>
            </div>

            {/* 8. Cloudflare Turnstile */}
            <div className="p-3.5 rounded-2xl border-2 border-[#111111] bg-stone-50/70 shadow-[0_2px_0_#111111] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-[#111111] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-lg bg-orange-600 text-white flex items-center justify-center text-[10px] font-mono font-bold">🛡</span>
                  Cloudflare Turnstile
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-900 border border-orange-200">
                  Bot Protection
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-600 leading-snug">
                Frictionless, privacy-preserving CAPTCHA challenge defending login endpoints against credential spraying and bot automation with zero visual puzzle annoyance.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
