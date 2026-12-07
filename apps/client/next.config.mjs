import { resolve } from 'node:path';
import { withSentryConfig } from '@sentry/nextjs/config';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Las dependencias viven en el node_modules de la raíz del monorepo.
  outputFileTracingRoot: resolve(import.meta.dirname, '../../'),
  transpilePackages: ['@repo/ui'],
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/node_modules', '**/example/**'],
    };
    return config;
  },
};

const sentryWebpackPluginOptions = {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: 'avilatek',
  // TODO: Replace with your actual project name in Sentry
  project: 'YOUR_PROJECT_NAME_IN_SENTRY',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,
  tracesSampleRate: 0.2,
  profilesSampleRate: 0.2,
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  hideSourceMaps: true,

  // Uncomment to route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js proxy, otherwise reporting of client-
  // side errors will fail.
  // tunnelRoute: "/monitoring",
};

const config =
  process.env.NODE_ENV === 'production'
    ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
    : nextConfig;

export default config;
