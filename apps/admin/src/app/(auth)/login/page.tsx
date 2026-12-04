import { projectIdentity } from '@repo/utils';
import type { Metadata } from 'next';
import { AdminLoginPage } from '@/src/features/admin/ui/pages/AdminLoginPage';

export const metadata: Metadata = {
  title: 'Acceso de administración',
  description: `Panel de administración de ${projectIdentity.name}.`,
};

export default function LoginRoute() {
  return <AdminLoginPage />;
}
