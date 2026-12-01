import type { init } from '@sentry/nextjs';

type SentryInitOptions = NonNullable<Parameters<typeof init>[0]>;
type DataCollection = NonNullable<SentryInitOptions['dataCollection']>;

// Sentry 11 collects every category below unless told otherwise.
// The template starts from the minimum; each project opts in to what it needs.
export const minimalDataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
};
