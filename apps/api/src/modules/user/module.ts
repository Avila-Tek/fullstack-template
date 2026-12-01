import { Module } from '@nestjs/common';
import { CreateUserPort } from './application/ports/in/CreateUserPort';
import { PasswordHasher } from './application/ports/out/PasswordHasher';
import { UserRepository } from './application/ports/out/UserRepository';
import { CreateUserUseCase } from './application/use-cases/CreateUserUseCase';
import { PasswordPolicy } from './domain/policies/PasswordPolicy';
import { UserRepositoryAdapter } from './infrastructure/persistence/UserRepositoryAdapter';
import { UserController } from './infrastructure/web/UserController';
import { GetUserByEmailUseCase } from './application/use-cases/GetUserByEmailUseCase';
import { GetUserByEmailPort } from './application/ports/in/GetUserByEmailPort';
import { GetUserByEmailService } from './infrastructure/services/GetUserByEmailService';
import { PasswordHasherAdapter } from '../auth/infrastructure/security/PasswordHasher';

@Module({
  providers: [
    GetUserByEmailService,
    PasswordPolicy,
    { provide: CreateUserPort, useClass: CreateUserUseCase },
    { provide: UserRepository, useClass: UserRepositoryAdapter },
    { provide: GetUserByEmailPort, useClass: GetUserByEmailUseCase },
    // Mismo adaptador que AuthModule: el hash que se genera aquí es el que sign-in verifica
    { provide: PasswordHasher, useClass: PasswordHasherAdapter },
  ],
  controllers: [UserController],
  exports: [CreateUserPort, GetUserByEmailPort],
})
export class UsersModule {}
