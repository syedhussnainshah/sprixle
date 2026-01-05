// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  // dsn: "https://05f20787c56a78732d229538fa5f645b@o4509949192503296.ingest.us.sentry.io/4509949194272768",
  dsn: "https://5c0d1ef57798574de8ec1222ec393ea2@o4509944068898816.ingest.us.sentry.io/4509944071061504",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});
