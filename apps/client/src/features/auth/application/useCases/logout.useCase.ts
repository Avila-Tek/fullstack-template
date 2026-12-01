import * as React from 'react';
import { useUser } from '@/src/shared/hooks/useUser';
import { useSignOutMutation } from '../mutations/useSignOut.mutation';

type SignOutResult = {
  success: boolean;
};

type Dependencies = {
  signOut: () => Promise<void>;
  clearSession: () => Promise<void>;
};

export async function signOutUseCase(
  deps: Dependencies
): Promise<SignOutResult> {
  try {
    await deps.signOut();
  } catch {
    // The access token is stateless: the API has nothing to revoke, so a
    // failed call must not keep the user signed in on this device.
  }

  try {
    await deps.clearSession();
    return { success: true };
  } catch {
    return { success: false };
  }
}

export function useSignOut() {
  const signOutMutation = useSignOutMutation();
  const { clearSession } = useUser();
  const [isPending, setIsPending] = React.useState(false);

  async function mutateAsync(): Promise<SignOutResult> {
    setIsPending(true);
    const result = await signOutUseCase({
      signOut: signOutMutation.mutateAsync,
      clearSession,
    });
    setIsPending(false);
    return result;
  }

  return { mutateAsync, isPending };
}
