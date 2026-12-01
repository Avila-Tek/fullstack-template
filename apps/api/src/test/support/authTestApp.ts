import 'reflect-metadata';
import type { Type } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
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

// Módulos reales (casos de uso, buses y argon2); solo se sustituye la persistencia.
export async function createAuthTestApp(): Promise<AuthTestApp> {
  const repository = new InMemoryUserRepository();
  const module = await Test.createTestingModule({
    imports: [BusModule, UsersModule, AuthModule],
  })
    .overrideProvider(UserRepository)
    .useValue(repository)
    .compile();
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
