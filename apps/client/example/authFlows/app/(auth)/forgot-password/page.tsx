import type { Metadata } from 'next';
import { ForgotPasswordPage } from '@/src/features/auth/ui/pages/ForgotPasswordPage';

export const metadata: Metadata = {
  title: 'Recuperar contraseña',
  description: 'Solicita un enlace para restablecer tu contraseña.',
};

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />;
}
