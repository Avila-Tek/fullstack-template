import 'reflect-metadata';
import type { Type } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AuthConfig } from '../../modules/auth/infrastructure/config/AuthConfig';
import { BusModule } from '../../bus.module';
import { AuthController } from '../../modules/auth/infrastructure/web/AuthController';
import { AuthModule } from '../../modules/auth/module';
import { UserRepository } from '../../modules/user/application/ports/out/UserRepository';
import { UserController } from '../../modules/user/infrastructure/web/UserController';
import { UsersModule } from '../../modules/user/module';
import { ZodValidationPipe } from '../../shared/pipes/zodValidationPipe';
import { InMemoryUserRepository } from './inMemoryUserRepository';

export interface AuthTestApp {
  module: TestingModule;
  repository: InMemoryUserRepository;
  authController: AuthController;
  userController: UserController;
}

// Secreto solo de pruebas: nunca se lee de process.env ni coincide con uno real.
export const testAuthConfig: AuthConfig = {
  jwtSecret: 'test-only-secret-not-used-anywhere-else-0001',
  jwtExpiresInSeconds: 900,
};

export async function compileAuthTestModule(
  repository: InMemoryUserRepository,
  authConfig: AuthConfig = testAuthConfig
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [BusModule, UsersModule, AuthModule],
  })
    .overrideProvider(UserRepository)
    .useValue(repository)
    .overrideProvider(AuthConfig)
    .useValue(authConfig)
    .compile();
}

// Módulos reales (casos de uso, buses, argon2 y JWT); solo se sustituyen la persistencia y la configuración.
export async function createAuthTestApp(): Promise<AuthTestApp> {
  const repository = new InMemoryUserRepository();
  const module = await compileAuthTestModule(repository);
  await module.init();

  return {
    module,
    repository,
    authController: module.get(AuthController),
    userController: module.get(UserController),
  };
}

// Aplica el pipe global con el metatype que Nest lee del parámetro @Body() del controlador.
export function parseBody<T>(
  controller: Type<unknown>,
  method: string,
  body: unknown
): T {
  const paramTypes: Type<unknown>[] = Reflect.getMetadata(
    'design:paramtypes',
    controller.prototype,
    method
  );
  return new ZodValidationPipe().transform(body, {
    type: 'body',
    metatype: paramTypes[0],
  }) as T;
}
