import type { Metadata } from 'next';
import { AuthCallbackPage } from '@/src/features/auth/ui/pages/AuthCallbackPage';

export const metadata: Metadata = {
  title: 'Autenticando',
  description: 'Completando la autenticación con tu proveedor.',
};

export default function AuthCallbackRoute() {
  return <AuthCallbackPage />;
}
