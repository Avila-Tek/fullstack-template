'use client';

import * as React from 'react';
import {
  clearLocalStorage,
  getLocalStorageItem,
  localStorageKeysEnumObject,
  setLocalStorageItem,
} from '@repo/services';
import { useQueryClient } from '@tanstack/react-query';
import { removeAccessTokenCookie, setAccessTokenCookie } from '@/src/lib/cookies';
import { useCurrentUserQuery } from '@/src/shared/currentUser/application/queries/useCurrentUser.query';
import {
  authStatusEnumObject,
  currentUserQueryKey,
  type TAuthStatusEnum,
} from '@/src/shared/currentUser/domain/currentUser.constants';
import type {
  CurrentUser,
} from '@/src/shared/currentUser/domain/currentUser.model';
import { type UserSession } from '@/src/shared/currentUser/domain/currentUser.model';
import { CurrentUserService } from '@/src/shared/currentUser/infrastructure';

interface UserContextState {
  user: CurrentUser | null;
  accessToken: string | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface UserContextActions {
  setSession: (session: UserSession) => Promise<void>;
  clearSession: () => Promise<void>;
  refreshSession: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

export type UserContextValue = UserContextState & UserContextActions;

export const UserContext = React.createContext<UserContextValue | null>(null);

interface UserProviderProps {
  children: React.ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const [accessToken, setAccessToken] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<TAuthStatusEnum>(
    authStatusEnumObject.loading
  );

  // Fetch current user with subscription data from shared/currentUser
  const {
    data: currentUser,
    isLoading: isUserLoading,
    error: userError,
    refetch: refetchUser,
  } = useCurrentUserQuery();

  const queryClient = useQueryClient();

  // Initialize from localStorage on mount
  React.useEffect(() => {
    const storedToken = getLocalStorageItem<string>(
      localStorageKeysEnumObject.accessToken
    );
    if (storedToken) {
      setAccessToken(storedToken);
    } else {
      setStatus(authStatusEnumObject.unauthenticated);
    }
  }, []);

  // Update status when current user data changes
  React.useEffect(() => {
    if (isUserLoading) {
      setStatus(authStatusEnumObject.loading);
    } else if (currentUser) {
      setStatus(authStatusEnumObject.authenticated);
    } else if (userError) {
      setStatus(authStatusEnumObject.unauthenticated);
    }
  }, [currentUser, isUserLoading, userError]);

  const setSession = React.useCallback(
    async (session: UserSession): Promise<void> => {
      // Cookie first: if the proxy cannot see the session, nothing is stored
      // and the user is not left half signed in.
      const stored = await setAccessTokenCookie(session.accessToken);
      if (!stored) {
        throw new Error('The session cookie could not be stored');
      }
      setLocalStorageItem(
        localStorageKeysEnumObject.accessToken,
        session.accessToken
      );
      setLocalStorageItem(localStorageKeysEnumObject.user, session.user);
      setAccessToken(session.accessToken);
      setStatus(authStatusEnumObject.authenticated);
    },
    []
  );

  const clearSession = React.useCallback(async (): Promise<void> => {
    // Cookie first: if it cannot be removed the session stays intact and
    // the user can retry, instead of the proxy still seeing a session.
    await removeAccessTokenCookie();
    clearLocalStorage([
      localStorageKeysEnumObject.accessToken,
      localStorageKeysEnumObject.user,
      localStorageKeysEnumObject.refreshToken,
    ]);
    queryClient.setQueryData(currentUserQueryKey, null);
    setAccessToken(null);
    setStatus(authStatusEnumObject.unauthenticated);
  }, [queryClient]);

  const refreshSession = React.useCallback(async () => {
    try {
      setStatus(authStatusEnumObject.loading);
      const session = await CurrentUserService.getSession();
      await setSession(session);
      // Also refresh current user data with subscription
      await refetchUser();
    } catch {
      await clearSession();
    }
  }, [setSession, clearSession, refetchUser]);

  const refetchUserWrapper = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: currentUserQueryKey,
    });
    await refetchUser();
  }, [refetchUser]);

  

  const value = React.useMemo<UserContextValue>(
    () => ({
      user: currentUser ?? null,
      accessToken,
      status,
      isAuthenticated: status === authStatusEnumObject.authenticated,
      isLoading: status === authStatusEnumObject.loading || isUserLoading,
      setSession,
      clearSession,
      refreshSession,
      refetchUser: refetchUserWrapper,
    }),
    [
      currentUser,
      accessToken,
      status,
      isUserLoading,
      setSession,
      clearSession,
      refreshSession,
      refetchUserWrapper,
    ]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
