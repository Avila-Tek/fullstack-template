/**
 * @jest-environment node
 */
import { createFeatureFlagProvider } from '@repo/feature-flags/api';

const mockPostHog = jest.fn();
const mockGrowthBook = jest.fn();

jest.mock('posthog-node', () => ({
  PostHog: function PostHog(...args: unknown[]): void {
    mockPostHog(...args);
  },
}));

jest.mock('@growthbook/growthbook', () => ({
  GrowthBook: function GrowthBook(...args: unknown[]): void {
    mockGrowthBook(...args);
  },
}));

describe('createFeatureFlagProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([undefined, '', 'toBeModified'])(
    'should refuse to create the PostHog client when the key is %p',
    (apiKey) => {
      expect(() =>
        createFeatureFlagProvider({
          provider: 'post_hog',
          postHog: apiKey === undefined ? undefined : { apiKey },
        })
      ).toThrow('PostHog API key is required');
      expect(mockPostHog).not.toHaveBeenCalled();
    }
  );

  it.each(['toBeModified', 'eu.i.posthog.com'])(
    'should refuse to create the PostHog client when the host is %p',
    (host) => {
      expect(() =>
        createFeatureFlagProvider({
          provider: 'post_hog',
          postHog: { apiKey: 'phc_realKey', host },
        })
      ).toThrow('PostHog host is not a valid URL');
      expect(mockPostHog).not.toHaveBeenCalled();
    }
  );

  it('should create the PostHog client with a valid key and host', () => {
    createFeatureFlagProvider({
      provider: 'post_hog',
      postHog: { apiKey: 'phc_realKey', host: 'https://eu.i.posthog.com' },
    });

    expect(mockPostHog).toHaveBeenCalledWith('phc_realKey', {
      host: 'https://eu.i.posthog.com',
    });
  });

  it.each([
    { apiKey: 'toBeModified', apiHost: 'https://cdn.growthbook.io' },
    { apiKey: '', apiHost: 'https://cdn.growthbook.io' },
    { apiKey: 'sdk-realKey', apiHost: 'toBeModified' },
  ])(
    'should refuse to create the GrowthBook provider when the config is %p',
    (growthBook) => {
      expect(() =>
        createFeatureFlagProvider({ provider: 'growth_book', growthBook })
      ).toThrow(/GrowthBook (API key is required|host is not a valid URL)/);
      expect(mockGrowthBook).not.toHaveBeenCalled();
    }
  );

  it('should create the GrowthBook provider with a valid key and host', () => {
    expect(() =>
      createFeatureFlagProvider({
        provider: 'growth_book',
        growthBook: {
          apiKey: 'sdk-realKey',
          apiHost: 'https://cdn.growthbook.io',
        },
      })
    ).not.toThrow();
  });
});
