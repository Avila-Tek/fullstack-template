import { z } from 'zod';

/**
 * Form DTOs for Auth feature
 *
 * This file contains:
 * - Zod schemas for form validation
 * - Form types (inferred from schemas)
 * - Default values factory functions
 *
 * NOTE: API input/output types come from @repo/schemas
 * These are UI-specific form types that may differ from API contracts
 * (e.g., confirmPassword field exists in form but not in API)
 */

/**
 * Shared field validations
 */
export const emailValidation = z
  .string()
  .min(1, 'El correo es obligatorio')
  .email('Por favor ingresa un correo válido');

export const passwordValidation = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  // Mismas reglas que PasswordPolicy de la API: si no, el registro falla con 400
  .regex(/[A-Z]/, 'La contraseña debe tener al menos una mayúscula')
  .regex(/[a-z]/, 'La contraseña debe tener al menos una minúscula')
  .regex(/\d/, 'La contraseña debe tener al menos un número')
  .regex(
    /[@$!%*?&]/,
    'La contraseña debe tener al menos un carácter especial (@$!%*?&)'
  );

const optionalNameValidation = z
  .string()
  .max(50, 'El nombre debe tener menos de 50 caracteres');

/**
 * Login form
 */
export const loginFormDefinition = z.object({
  email: emailValidation,
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export type TLoginForm = z.infer<typeof loginFormDefinition>;

export function createLoginDefaultValues(
  partial?: Partial<TLoginForm>
): TLoginForm {
  return {
    email: partial?.email ?? '',
    password: partial?.password ?? '',
  };
}

/**
 * Sign up form
 */
const signUpBaseSchema = z.object({
  firstName: optionalNameValidation,
  lastName: optionalNameValidation,
  email: emailValidation,
  password: passwordValidation,
  rePassword: z.string().min(1, 'Por favor confirma tu contraseña'),
});

export const signUpFormDefinition = signUpBaseSchema.superRefine(
  (data, ctx) => {
    if (data.password !== data.rePassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Las contraseñas no coinciden',
        path: ['rePassword'],
      });
    }
  }
);

export type TSignUpForm = z.infer<typeof signUpBaseSchema>;

export function createSignUpDefaultValues(
  partial?: Partial<TSignUpForm>
): TSignUpForm {
  return {
    firstName: partial?.firstName ?? '',
    lastName: partial?.lastName ?? '',
    email: partial?.email ?? '',
    password: partial?.password ?? '',
    rePassword: partial?.rePassword ?? '',
  };
}
