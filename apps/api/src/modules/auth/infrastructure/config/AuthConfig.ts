import { z } from 'zod';

const authEnvSchema = z.object({
  JWT_SECRET: z
    .string({ error: 'is required' })
    .min(32, 'must have at least 32 characters'),
  JWT_EXPIRES_IN_SECONDS: z.coerce
    .number({ error: 'must be a number of seconds' })
    .int('must be an integer number of seconds')
    .positive('must be greater than 0'),
});

export abstract class AuthConfig {
  abstract readonly jwtSecret: string;
  abstract readonly jwtExpiresInSeconds: number;
}

export function loadAuthConfig(env: NodeJS.ProcessEnv): AuthConfig {
  const parsed = authEnvSchema.safeParse(env);

  if (!parsed.success) {
    // Solo nombres y motivos: el valor de un secreto nunca debe llegar a los logs.
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')} ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid auth environment variables: ${details}`);
  }

  return {
    jwtSecret: parsed.data.JWT_SECRET,
    jwtExpiresInSeconds: parsed.data.JWT_EXPIRES_IN_SECONDS,
  };
}
