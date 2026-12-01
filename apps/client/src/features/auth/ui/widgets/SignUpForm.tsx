'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import {
  DEFAULT_AUTHENTICATED_ROUTE,
  LOGIN_ROUTE,
} from '@/src/shared/constants/routesConfig';
import { useUser } from '@/src/shared/hooks/useUser';
import { useSignIn } from '../../application/useCases/login.useCase';
import { useSignUp } from '../../application/useCases/signUp.useCase';
import {
  authPageTypeEnumObject,
  authSearchParamEnumObject,
  getRandomTagline,
} from '../../domain/auth.constants';
import {
  createSignUpDefaultValues,
  signUpFormDefinition,
  type TSignUpForm,
} from '../../infrastructure/auth.form';
import { AuthCard } from '../components/AuthCard';
import { AuthDivider } from '../components/AuthDivider';
import { AuthHeader } from '../components/AuthHeader';
import { GoogleLoginButton } from '../components/GoogleLoginButton';
import { SignUpFormContent } from '../components/SignUpFormContent';

export function SignUpForm() {
  const router = useRouter();
  const [tagline] = React.useState(() =>
    getRandomTagline(authPageTypeEnumObject.signUp)
  );

  const signUp = useSignUp();
  const signIn = useSignIn();
  const { setSession, refetchUser } = useUser();

  const methods = useForm<TSignUpForm>({
    defaultValues: createSignUpDefaultValues(),
    resolver: zodResolver(signUpFormDefinition),
  });

  async function onSubmit(data: TSignUpForm) {
    if (signUp.isPending || signIn.isPending) {
      return;
    }

    const result = await signUp.mutateAsync(data);

    if (result.success) {
      if (result.result?.requiresEmailConfirmation) {
        const emailParam = encodeURIComponent(data.email);
        router.push(
          `/verify-email?${authSearchParamEnumObject.email}=${emailParam}`
        );
      } else if (result.result?.user) {
        // Auto sign-in after successful signup
        const signInResult = await signIn.mutateAsync({
          email: data.email,
          password: data.password,
        });

        if (signInResult.success && signInResult.session) {
          // Without the session cookie the proxy would bounce /dashboard;
          // the account already exists, so fall back to a manual sign-in.
          try {
            await setSession(signInResult.session);
          } catch {
            router.push(LOGIN_ROUTE);
            return;
          }
          // Refetch user data from UserContext (which includes subscription)
          await refetchUser();
          router.push(DEFAULT_AUTHENTICATED_ROUTE);
        }
      }
    }
  }

  const header = <AuthHeader title="Crea una cuenta" subtitle={tagline} />;

  const footer = (
    <React.Fragment>
      <p className="text-center text-sm txt-quaternary-500">
        ¿Ya tienes una cuenta?{' '}
        <Link
          href="/login"
          className="font-medium txt-brand-primary-600 hover:underline underline-offset-4"
        >
          Inicia sesión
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
            <SignUpFormContent
              disabled={signUp.isPending}
              error={signUp.error}
            />
          </form>
        </FormProvider>
      </div>
    </AuthCard>
  );
}
