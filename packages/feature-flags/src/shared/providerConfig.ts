import { getConfiguredUrl, getConfiguredValue } from '@repo/utils';

type OptionalValue = string | null | undefined;

export interface PostHogConfigInput {
  token?: OptionalValue;
  apiHost?: OptionalValue;
}

export interface PostHogConfig {
  token: string;
  apiHost: string;
}

export interface GrowthBookConfigInput {
  clientKey?: OptionalValue;
  apiHost?: OptionalValue;
}

export interface GrowthBookConfig {
  clientKey: string;
  apiHost: string;
}

export function getPostHogConfig(
  input: PostHogConfigInput
): PostHogConfig | undefined {
  const token = getConfiguredValue(input.token);
  const apiHost = getConfiguredUrl(input.apiHost, {
    allowRootRelativePath: true,
  });
  return token && apiHost ? { token, apiHost } : undefined;
}

export function getGrowthBookConfig(
  input: GrowthBookConfigInput
): GrowthBookConfig | undefined {
  const clientKey = getConfiguredValue(input.clientKey);
  const apiHost = getConfiguredUrl(input.apiHost);
  return clientKey && apiHost ? { clientKey, apiHost } : undefined;
}
