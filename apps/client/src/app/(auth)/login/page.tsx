import type { Metadata } from 'next';
import { LoginPage } from '@/src/features/auth/ui/pages/LoginPage';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description: 'Inicia sesión en tu cuenta.',
};

export default function LoginRoute() {
  return <LoginPage />;
}
