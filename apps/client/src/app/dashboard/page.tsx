import type { Metadata } from 'next';
import type * as React from 'react';
import { LogoutButton } from '@/src/features/auth/ui/components/LogoutButton';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Página privada de ejemplo.',
};

export default function DashboardRoute(): React.JSX.Element {
  return (
    <main className="flex items-center justify-center min-h-svh">
      <div className="flex flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm">
          Página privada de ejemplo. Solo se muestra con una sesión iniciada.
        </p>
        <LogoutButton />
      </div>
    </main>
  );
}
