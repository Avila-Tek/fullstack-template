import { useUser } from '@/src/shared/hooks/useUser';
import { useSignOutMutation } from '../mutations/useSignOut.mutation';

interface Dependencies {
  signOut: () => Promise<void>;
  clearSession: () => void;
}

export async function signOutUseCase(deps: Dependencies): Promise<void> {
  try {
    await deps.signOut();
  } catch {
    // The access token is stateless: the API has nothing to revoke, so a
    // failed call must not keep the user signed in on this device.
  }

  deps.clearSession();
}

export function useSignOut(): () => Promise<void> {
  const signOutMutation = useSignOutMutation();
  const { clearSession } = useUser();

  return function signOut(): Promise<void> {
    return signOutUseCase({
      signOut: signOutMutation.mutateAsync,
      clearSession,
    });
  };
}
