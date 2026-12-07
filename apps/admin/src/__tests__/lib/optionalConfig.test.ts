import {
  getGrowthBookConfig,
  getPostHogConfig,
} from '@repo/feature-flags/shared';
import {
  getConfiguredUrl,
  getConfiguredValue,
  getSentryDsn,
} from '@repo/utils';

const notConfigured = [
  undefined,
  null,
  '',
  '   ',
  'toBeModified',
  'TOBEMODIFIED',
  ' toBeModified ',
  'insertYourDNS',
];

describe('getConfiguredValue', () => {
  it.each(notConfigured)('should treat %p as not configured', (value) => {
    expect(getConfiguredValue(value)).toBeUndefined();
  });

  it('should return the trimmed value when it is a real one', () => {
    expect(getConfiguredValue(' phc_realKey ')).toBe('phc_realKey');
  });
});

describe('getConfiguredUrl', () => {
  it.each([
    ...notConfigured,
    'eu.i.posthog.com',
    'ftp://eu.i.posthog.com',
    'https://',
    '/ingest',
  ])('should treat %p as not configured', (value) => {
    expect(getConfiguredUrl(value)).toBeUndefined();
  });

  it.each(['https://eu.i.posthog.com', 'http://localhost:8000'])(
    'should accept the absolute URL %p',
    (value) => {
      expect(getConfiguredUrl(value)).toBe(value);
    }
  );

  it('should accept a root-relative path only when the caller allows it', () => {
    const options = { allowRootRelativePath: true };

    expect(getConfiguredUrl('/ingest', options)).toBe('/ingest');
    expect(getConfiguredUrl('toBeModified', options)).toBeUndefined();
    expect(getConfiguredUrl('ingest', options)).toBeUndefined();
    expect(getConfiguredUrl('//evil.example', options)).toBeUndefined();
  });
});

describe('getSentryDsn', () => {
  it.each([
    ...notConfigured,
    'not-a-dsn',
    'https://o0.ingest.sentry.io/123',
    'https://publicKey@o0.ingest.sentry.io',
    'https://publicKey@o0.ingest.sentry.io/project',
    'ftp://publicKey@o0.ingest.sentry.io/123',
  ])('should treat %p as not configured', (value) => {
    expect(getSentryDsn(value)).toBeUndefined();
  });

  it.each([
    'https://publicKey@o0.ingest.sentry.io/123',
    'http://publicKey@localhost:9000/sub/path/7',
  ])('should accept the DSN %p', (value) => {
    expect(getSentryDsn(value)).toBe(value);
  });
});

describe('getPostHogConfig', () => {
  it.each([
    { token: 'toBeModified', apiHost: 'toBeModified' },
    { token: undefined, apiHost: undefined },
    { token: '', apiHost: '' },
    { token: 'phc_realKey', apiHost: 'toBeModified' },
    { token: 'phc_realKey', apiHost: '' },
    { token: 'phc_realKey', apiHost: 'eu.i.posthog.com' },
    { token: 'toBeModified', apiHost: 'https://eu.i.posthog.com' },
    { token: '', apiHost: 'https://eu.i.posthog.com' },
  ])('should treat %p as not configured', (input) => {
    expect(getPostHogConfig(input)).toBeUndefined();
  });

  it('should return the config when the key and an absolute host are set', () => {
    expect(
      getPostHogConfig({
        token: 'phc_realKey',
        apiHost: 'https://eu.i.posthog.com',
      })
    ).toEqual({ token: 'phc_realKey', apiHost: 'https://eu.i.posthog.com' });
  });

  it('should accept a same-origin proxy path as host', () => {
    expect(
      getPostHogConfig({ token: 'phc_realKey', apiHost: '/ingest' })
    ).toEqual({ token: 'phc_realKey', apiHost: '/ingest' });
  });
});

describe('getGrowthBookConfig', () => {
  it.each([
    { clientKey: 'toBeModified', apiHost: 'toBeModified' },
    { clientKey: undefined, apiHost: undefined },
    { clientKey: 'sdk-realKey', apiHost: 'toBeModified' },
    { clientKey: 'sdk-realKey', apiHost: '/proxy' },
    { clientKey: '', apiHost: 'https://cdn.growthbook.io' },
  ])('should treat %p as not configured', (input) => {
    expect(getGrowthBookConfig(input)).toBeUndefined();
  });

  it('should return the config when the key and the host are set', () => {
    expect(
      getGrowthBookConfig({
        clientKey: 'sdk-realKey',
        apiHost: 'https://cdn.growthbook.io',
      })
    ).toEqual({
      clientKey: 'sdk-realKey',
      apiHost: 'https://cdn.growthbook.io',
    });
  });
});
