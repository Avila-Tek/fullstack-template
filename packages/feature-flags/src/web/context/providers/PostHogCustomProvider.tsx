'use client';

import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';
import React from 'react';
import { getPostHogConfig } from '../../../shared/providerConfig';
import {
  disabledFeatureFlagContext,
  FeatureFlagContext,
} from '../FeatureFlagContext';

/**
 * Props for the custom PostHog provider component.
 */
type PostHogProviderProps = {
  token?: string;
  children: React.ReactNode;
} & Parameters<typeof posthog.init>['1'];

/**
 * Custom provider component for PostHog feature flags.
 * Initializes PostHog and provides context methods for feature flags interaction.
 *
 * @param {PostHogProviderProps} props - The props for PostHogProvider.
 * @throws {TypeError} When used outside of `FeatureFlagContextProvider`.
 */
export function CustomPostHogProvider({
  children,
  ...props
}: PostHogProviderProps) {
  const ctx = React.useContext(FeatureFlagContext);

  if (ctx === null || typeof ctx === 'undefined') {
    throw new TypeError(
      'React.useContext of FeatureFlagContext must be used inside FeatureFlagContextProvider'
    );
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: This is need for init posthog
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const postHogConfig = getPostHogConfig({
        token: props.token,
        apiHost: props.api_host,
      });
      if (!postHogConfig) {
        ctx.setContext(disabledFeatureFlagContext);
        return;
      }
      posthog.init(postHogConfig.token, {
        ...props,
        api_host: postHogConfig.apiHost,
        person_profiles: 'identified_only',
        capture_pageview: false, // Disable automatic pageview capture, as we capture manually
      });
      ctx.setContext({
        useFeatureFlagPayload: function (name: string) {
          return posthog.getFeatureFlagPayload(name);
        },
        useFeatureFlagValue: function (name: string) {
          let enabled: boolean = false;
          posthog.onFeatureFlags(function () {
            enabled = Boolean(posthog.isFeatureEnabled(name));
          });
          enabled = Boolean(posthog.isFeatureEnabled(name));
          return enabled;
        },
        useIdUser: function (user: { id: string } & Record<string, any>) {
          posthog.identify(user.id, user);
        },
      });
    }
  }, [ctx.setContext, props.token, props.api_host]);

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
