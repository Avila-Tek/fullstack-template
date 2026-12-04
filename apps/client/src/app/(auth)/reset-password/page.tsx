import type { Metadata } from 'next';
import { ResetPasswordPage } from '@/src/features/auth/ui/pages/ResetPasswordPage';

export const metadata: Metadata = {
  title: 'Restablecer contraseña',
  description: 'Crea una nueva contraseña para tu cuenta.',
};

export default function ResetPasswordRoute() {
  return <ResetPasswordPage />;
}
