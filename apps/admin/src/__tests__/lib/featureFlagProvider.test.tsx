import {
  FeatureFlagContextProvider,
  PostHogPageView,
  type TFeatureFlagConfig,
  useFeatureFlagPayload,
  useFeatureFlagValue,
  useIdentifyUser,
} from '@repo/feature-flags/web';
import { render, screen } from '@testing-library/react';
import posthog from 'posthog-js';
import React from 'react';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: {
    __loaded: false,
    init: jest.fn(),
    capture: jest.fn(),
    identify: jest.fn(),
    isFeatureEnabled: jest.fn(() => true),
    onFeatureFlags: jest.fn(),
    getFeatureFlagPayload: jest.fn(() => ({ variant: 'b' })),
  },
}));

jest.mock('posthog-js/react', () => ({
  PostHogProvider: ({ children }: { children: React.ReactNode }) => children,
  usePostHog: () => jest.requireMock('posthog-js').default,
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/login',
  useSearchParams: () => new URLSearchParams(),
}));

function FlagProbe(): React.JSX.Element {
  const enabled = useFeatureFlagValue('release_full_template');
  const payload = useFeatureFlagPayload('release_full_template');
  const identify = useIdentifyUser();

  React.useEffect(() => {
    identify({ id: 'user-1' });
  }, [identify]);

  return (
    <span>
      flag:{String(enabled)} payload:{JSON.stringify(payload ?? null)}
    </span>
  );
}

function renderWithConfig(config: Partial<TFeatureFlagConfig>): void {
  render(
    <FeatureFlagContextProvider
      config={{ provider: 'post_hog', env: 'prod', ...config }}
    >
      <FlagProbe />
      <PostHogPageView />
    </FeatureFlagContextProvider>
  );
}

describe('FeatureFlagContextProvider with PostHog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    { token: 'toBeModified', api_host: 'toBeModified' },
    { token: undefined, api_host: undefined },
    { token: '', api_host: '' },
    { token: 'phc_realKey', api_host: 'toBeModified' },
    { token: 'toBeModified', api_host: 'https://eu.i.posthog.com' },
  ])(
    'should render with flags off and never touch the SDK when the config is %p',
    async (config) => {
      renderWithConfig(config);

      expect(
        await screen.findByText('flag:false payload:null')
      ).toBeInTheDocument();
      expect(posthog.init).not.toHaveBeenCalled();
      expect(posthog.capture).not.toHaveBeenCalled();
      expect(posthog.identify).not.toHaveBeenCalled();
      expect(posthog.isFeatureEnabled).not.toHaveBeenCalled();
      expect(posthog.getFeatureFlagPayload).not.toHaveBeenCalled();
    }
  );

  it('should initialise PostHog and read flags from it when the key and host are valid', async () => {
    renderWithConfig({
      token: 'phc_realKey',
      api_host: 'https://eu.i.posthog.com',
    });

    expect(
      await screen.findByText('flag:true payload:{"variant":"b"}')
    ).toBeInTheDocument();
    expect(posthog.init).toHaveBeenCalledTimes(1);
    expect(posthog.init).toHaveBeenCalledWith(
      'phc_realKey',
      expect.objectContaining({ api_host: 'https://eu.i.posthog.com' })
    );
    expect(posthog.isFeatureEnabled).toHaveBeenCalledWith(
      'prod-release_full_template'
    );
  });
});
