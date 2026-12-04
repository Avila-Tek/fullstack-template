'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { useFormContext } from 'react-hook-form';
import type { TLoginForm } from '../../infrastructure/auth.form';
import { FormError } from './FormError';
import { LoadingButton } from './LoadingButton';
import { PasswordInput } from './PasswordInput';

interface LoginFormContentProps {
  disabled: boolean;
  error?: Error | null;
}

export function LoginFormContent({ disabled, error }: LoginFormContentProps) {
  const { control } = useFormContext<TLoginForm>();

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="email"
        render={({ field }) => (
          <FormItem className="space-y-2">
            <FormLabel className="txt-secondary-700 text-sm font-medium">
              Correo electrónico
            </FormLabel>
            <FormControl>
              <Input
                type="email"
                placeholder="tu@ejemplo.com"
                autoComplete="email"
                className="h-11 rounded-xl"
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="password"
        render={({ field }) => (
          <FormItem className="space-y-2">
            <FormLabel className="txt-secondary-700 text-sm font-medium">
              Contraseña
            </FormLabel>
            <FormControl>
              <PasswordInput
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                className="h-11 rounded-xl"
                disabled={disabled}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormError message={error?.message} />

      <div className="pt-2">
        <LoadingButton
          type="submit"
          loading={disabled}
          loadingText="Iniciando sesión..."
        >
          Continuar
        </LoadingButton>
      </div>
    </div>
  );
}
