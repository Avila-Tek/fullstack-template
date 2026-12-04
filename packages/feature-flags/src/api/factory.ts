import { getConfiguredUrl, getConfiguredValue } from '@repo/utils';
import { featureFlagProviders, TFeatureFlagProvider } from '../shared';
import { GrowthBookProvider, PostHogProvider } from './providers';
import { IFeatureFlagProvider } from './providers/interfaces';

export interface FeatureFlagConfig {
  provider: TFeatureFlagProvider;
  postHog?: {
    apiKey: string;
    host?: string;
  };
  growthBook?: {
    apiKey: string;
    apiHost?: string;
  };
}

// An absent host falls back to the provider default; a placeholder or malformed one is a partial configuration.
function resolveOptionalHost(
  host: string | undefined,
  providerName: string
): string | undefined {
  if (!host?.trim()) return undefined;
  const configuredHost = getConfiguredUrl(host);
  if (!configuredHost) {
    throw new Error(`${providerName} host is not a valid URL`);
  }
  return configuredHost;
}

export function createFeatureFlagProvider(
  config: FeatureFlagConfig
): IFeatureFlagProvider {
  switch (config.provider) {
    case featureFlagProviders.post_hog: {
      const apiKey = getConfiguredValue(config.postHog?.apiKey);
      if (!apiKey) {
        throw new Error('PostHog API key is required');
      }
      return new PostHogProvider(
        apiKey,
        resolveOptionalHost(config.postHog?.host, 'PostHog')
      );
    }

    case featureFlagProviders.growth_book: {
      const apiKey = getConfiguredValue(config.growthBook?.apiKey);
      if (!apiKey) {
        throw new Error('GrowthBook API key is required');
      }
      return new GrowthBookProvider(
        apiKey,
        resolveOptionalHost(config.growthBook?.apiHost, 'GrowthBook')
      );
    }

    default:
      throw new Error(`Unknown feature flag provider: ${config.provider}`);
  }
}
