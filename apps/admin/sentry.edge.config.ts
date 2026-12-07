// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';
import { minimalDataCollection } from './src/lib/sentry/dataCollection';
import { getAppSentryDsn } from './src/lib/sentry/sentryDsn';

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
