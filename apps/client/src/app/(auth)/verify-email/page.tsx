import type { Metadata } from 'next';
import { VerifyEmailPage } from '@/src/features/auth/ui/pages/VerifyEmailPage';

export const metadata: Metadata = {
  title: 'Verificar correo',
  description: 'Verifica tu correo para activar tu cuenta.',
};

export default function VerifyEmailRoute() {
  return <VerifyEmailPage />;
}
