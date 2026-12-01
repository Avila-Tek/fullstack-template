'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { CALLBACK_URL_PARAM } from '@/src/shared/constants/routesConfig';
import { useUser } from '@/src/shared/hooks/useUser';
import { resolvePostAuthRedirect } from '@/src/shared/utils/routes.utils';
import { useSignIn } from '../../application/useCases/login.useCase';
import {
  authPageTypeEnumObject,
  getRandomTagline,
} from '../../domain/auth.constants';
import {
  createLoginDefaultValues,
  loginFormDefinition,
  type TLoginForm,
} from '../../infrastructure/auth.form';
import { AuthCard } from '../components/AuthCard';
import { AuthDivider } from '../components/AuthDivider';
import { AuthHeader } from '../components/AuthHeader';
import { GoogleLoginButton } from '../components/GoogleLoginButton';
import { LoginFormContent } from '../components/LoginFormContent';

const SESSION_ERROR = 'No se pudo iniciar la sesión. Inténtalo de nuevo.';

export function LoginForm() {
  const [tagline] = React.useState(() =>
    getRandomTagline(authPageTypeEnumObject.login)
  );

  const router = useRouter();
  const searchParams = useSearchParams();
  const signIn = useSignIn();
  const { setSession, refetchUser } = useUser();
  const [sessionError, setSessionError] = React.useState<Error | null>(null);

  const methods = useForm<TLoginForm>({
    defaultValues: createLoginDefaultValues(),
    resolver: zodResolver(loginFormDefinition),
  });

  async function onSubmit(data: TLoginForm) {
    if (signIn.isPending) {
      return;
    }
    setSessionError(null);
    const result = await signIn.mutateAsync(data);
    if (result.success && result.session) {
      // The cookie must exist before navigating: the proxy decides on it.
      try {
        await setSession(result.session);
      } catch {
        setSessionError(new Error(SESSION_ERROR));
        return;
      }
      // Refetch user data from UserContext (which includes subscription)
      await refetchUser();
      router.push(
        resolvePostAuthRedirect(searchParams.get(CALLBACK_URL_PARAM))
      );
    }
  }

  const header = <AuthHeader title="Bienvenido de vuelta" subtitle={tagline} />;

  const footer = (
    <React.Fragment>
      <p className="text-center text-sm txt-quaternary-500">
        ¿Eres nuevo?{' '}
        <Link
          href="/signup"
          className="font-medium txt-brand-primary-600 hover:underline underline-offset-4"
        >
          Crea una cuenta
        </Link>
      </p>
    </React.Fragment>
  );

  return (
    <AuthCard header={header} footer={footer}>
      <div className="space-y-4">
        <GoogleLoginButton />
        <AuthDivider text="o" />
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
            <LoginFormContent
              disabled={signIn.isPending}
              error={signIn.error ?? sessionError}
            />
          </form>
        </FormProvider>
      </div>
    </AuthCard>
  );
}
