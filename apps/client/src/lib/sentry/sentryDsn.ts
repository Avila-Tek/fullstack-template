import { getSentryDsn } from '@repo/utils';

export function getAppSentryDsn(): string | undefined {
  // Read literally so Next can inline it into the browser and Edge bundles.
  return getSentryDsn(process.env.NEXT_PUBLIC_SENTRY_DSN);
}
