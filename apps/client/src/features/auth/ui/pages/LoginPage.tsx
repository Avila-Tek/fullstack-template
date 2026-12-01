'use client';

import { Suspense } from 'react';
import { LoginForm } from '../widgets/LoginForm';

export function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
