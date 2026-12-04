import { getEnumObjectFromArray } from '@repo/utils';

export const authSearchParam = [
  'token_hash',
  'type',
  'email',
  'reset',
] as const;
export type TAuthSearchParamEnum = (typeof authSearchParam)[number];
export const authSearchParamEnumObject =
  getEnumObjectFromArray(authSearchParam);

export const authTaglines: Record<TAuthPageTypeEnum, Array<string>> = {
  login: ['Bienvenido de vuelta.', 'Inicia sesión para continuar.'],
  signUp: ['Crea tu cuenta para empezar.', 'Solo te tomará un minuto.'],
  forgotPassword: [
    '¡No te preocupes, te ayudamos!',
    'Le pasa a los mejores.',
    'Vamos a ponerte de vuelta en marcha.',
  ],
  verifyEmail: [
    '¡Ya casi!',
    'Un paso más hacia la grandeza.',
    'Verifica tu correo para continuar.',
  ],
} as const;

/**
 * Get motivational taglines for auth pages
 */
export function getRandomTagline(page: TAuthPageTypeEnum): string {
  const taglines = authTaglines[page];
  const index = Math.floor(Math.random() * taglines.length);
  return taglines[index] ?? taglines[0] ?? '';
}

export const authPageType = [
  'login',
  'signUp',
  'forgotPassword',
  'verifyEmail',
] as const;
export type TAuthPageTypeEnum = (typeof authPageType)[number];
export const authPageTypeEnumObject = getEnumObjectFromArray(authPageType);

export const supabaseOtpType = ['email'] as const;
export type TSupabaseOtpType = (typeof supabaseOtpType)[number];
export const supabaseOtpTypeEnumObject =
  getEnumObjectFromArray(supabaseOtpType);
