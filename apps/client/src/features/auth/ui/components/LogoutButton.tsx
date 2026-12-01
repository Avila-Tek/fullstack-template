'use client';

import { Button } from '@repo/ui/components/button';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { LOGIN_ROUTE } from '@/src/shared/constants/routesConfig';
import { useSignOut } from '../../application/useCases/logout.useCase';
import { FormError } from './FormError';

const SIGN_OUT_ERROR = 'No se pudo cerrar la sesión. Inténtalo de nuevo.';

export function LogoutButton(): React.JSX.Element {
  const router = useRouter();
  const signOut = useSignOut();
  const [error, setError] = React.useState<string>();

  async function handleSignOut(): Promise<void> {
    setError(undefined);
    const result = await signOut.mutateAsync();
    if (!result.success) {
      setError(SIGN_OUT_ERROR);
      return;
    }
    router.replace(LOGIN_ROUTE);
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={signOut.isPending}
        onClick={handleSignOut}
      >
        {signOut.isPending ? 'Cerrando sesión...' : 'Cerrar sesión'}
      </Button>
      <FormError message={error} />
    </div>
  );
}
