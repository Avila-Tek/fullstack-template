import type { Metadata } from 'next';
import { SignUpPage } from '@/src/features/auth/ui/pages/SignUpPage';

export const metadata: Metadata = {
  title: 'Crear cuenta',
  description: 'Crea tu cuenta.',
};

export default function SignUpRoute() {
  return <SignUpPage />;
}
