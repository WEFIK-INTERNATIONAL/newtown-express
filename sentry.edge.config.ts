// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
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
    return event;
  },
});
