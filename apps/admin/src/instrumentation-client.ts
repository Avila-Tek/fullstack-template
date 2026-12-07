// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';
import { minimalDataCollection } from './lib/sentry/dataCollection';
import { getAppSentryDsn } from './lib/sentry/sentryDsn';

const dsn = getAppSentryDsn();

// Sentry stays off until NEXT_PUBLIC_SENTRY_DSN holds a valid DSN.
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV, // "development", "staging", "production"

    // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
    tracesSampleRate: 0.2,

    // Minimal data collection: see src/lib/sentry/dataCollection.ts
    dataCollection: minimalDataCollection,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
