'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminLayout } from '@/src/features/admin/ui/layouts/AdminLayout';
import { useSignOut } from '@/src/features/auth/application/useCases/logout.useCase';
import { useUser } from '@/src/shared/hooks/useUser';

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useUser();
  const signOut = useSignOut();

  async function handleSignOut(): Promise<void> {
    await signOut();
    router.replace('/login');
  }

  return (
    <AdminLayout user={user} isLoading={isLoading} onSignOut={handleSignOut}>
      {children}
    </AdminLayout>
  );
}
