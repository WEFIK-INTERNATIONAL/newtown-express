// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in the browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://59f6d418d2397abf68acb9cd5325d262@o4512090505019392.ingest.us.sentry.io/4512090507313152",

  // Tracing sample rate
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

  // Session replay sample rates
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: false,
      blockAllMedia: true,
    }),
  ],

  // Ignore benign browser-level IndexedDB eviction errors that occur when WebKit (Safari/iOS)
  // terminates local storage during backgrounding, memory pressure, or page navigation.
  ignoreErrors: [
    "Database deleted by request of the user",
    "UnknownError: Database deleted by request of the user",
    /Database deleted by request of the user/i,
    /The user denied permission to access the database/i,
    /quota exceeded/i,
  ],

  // Privacy & PII Sanitizer: Do NOT log payment proofs or plain emails
  beforeSend(event, hint) {
    // Drop benign browser-level IndexedDB eviction exceptions
    const originalErr = hint?.originalException;
    const rawMsg = (
      (typeof originalErr === "string" ? originalErr : (originalErr as Error)?.message || "") +
      " " +
      (event.exception?.values?.map((v) => `${v.type} ${v.value}`).join(" ") || "")
    ).toLowerCase();

    if (
      rawMsg.includes("database deleted by request of the user") ||
      rawMsg.includes("the user denied permission to access the database")
    ) {
      return null;
    }
    if (event.user && event.user.email) {
      const parts = event.user.email.split("@");
      const name = parts[0] || "";
      const domain = parts[1] || "domain.com";
      event.user.email = `${name.charAt(0)}***@${domain}`;
    }

    if (event.extra) {
      if (typeof event.extra.proofImage === "string") {
        event.extra.proofImage = "[REDACTED_IMAGE_DATA]";
      }
      if (typeof event.extra.screenshotBase64 === "string") {
        event.extra.screenshotBase64 = "[REDACTED_IMAGE_DATA]";
      }
      if (typeof event.extra.otp === "string") {
        event.extra.otp = "[REDACTED_OTP]";
      }
    }

    return event;
  },
});
