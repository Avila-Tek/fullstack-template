import { minimalDataCollection } from '@/src/lib/sentry/dataCollection';

const mockInit = jest.fn();

jest.mock('@sentry/nextjs', () => ({
  init: (...args: unknown[]) => mockInit(...args),
  captureRouterTransitionStart: jest.fn(),
}));

const validDsn = 'https://publicKey@o0.ingest.sentry.io/123';

type EntryPointLoader = () => Promise<unknown>;

const entryPoints: [string, EntryPointLoader][] = [
  ['browser', () => import('@/src/instrumentation-client')],
  ['server', () => import('@/sentry.server.config')],
  ['edge', () => import('@/sentry.edge.config')],
];

async function loadEntryPoint(
  load: EntryPointLoader,
  dsn: string | undefined
): Promise<void> {
  if (dsn === undefined) {
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
  } else {
    process.env.NEXT_PUBLIC_SENTRY_DSN = dsn;
  }
  await jest.isolateModulesAsync(async () => {
    await load();
    // The browser entry point loads the SDK through a dynamic import.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe.each(entryPoints)('Sentry %s entry point', (_name, load) => {
  const originalDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

  beforeEach(() => {
    mockInit.mockClear();
  });

  afterAll(() => {
    if (originalDsn === undefined) {
      delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    } else {
      process.env.NEXT_PUBLIC_SENTRY_DSN = originalDsn;
    }
  });

  it.each([
    undefined,
    '',
    'insertYourDNS',
    'toBeModified',
    'not-a-dsn',
    'https://o0.ingest.sentry.io/123',
  ])('should not initialise the SDK when the DSN is %p', async (dsn) => {
    await loadEntryPoint(load, dsn);

    expect(mockInit).not.toHaveBeenCalled();
  });

  it('should initialise the SDK with minimal data collection when the DSN is valid', async () => {
    await loadEntryPoint(load, validDsn);

    expect(mockInit).toHaveBeenCalledTimes(1);
    expect(mockInit).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: validDsn,
        dataCollection: minimalDataCollection,
      })
    );
  });
});
