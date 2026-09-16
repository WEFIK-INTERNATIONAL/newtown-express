// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://59f6d418d2397abf68acb9cd5325d262@o4512090505019392.ingest.us.sentry.io/4512090507313152",

  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

  beforeSend(event) {
    if (event.user && event.user.email) {
      const parts = event.user.email.split("@");
      const name = parts[0] || "";
      const domain = parts[1] || "domain.com";
      event.user.email = `${name.charAt(0)}***@${domain}`;
    }

    if (event.request && event.request.data) {
      try {
        const data = typeof event.request.data === "string" ? JSON.parse(event.request.data) : event.request.data;
        if (data.proofImage) data.proofImage = "[REDACTED_IMAGE_DATA]";
        if (data.screenshotBase64) data.screenshotBase64 = "[REDACTED_IMAGE_DATA]";
        if (data.otp) data.otp = "[REDACTED_OTP]";
        event.request.data = data;
      } catch {
        // preserve non-json
      }
    }

    return event;
  },
});
