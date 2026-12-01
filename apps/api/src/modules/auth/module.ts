import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { GetCurrentUserUseCase } from './application/use-case/GetCurrentUserUseCase';
import { SignInUseCase } from './application/use-case/SignInUseCase';
import { TokenGenerator } from './application/ports/out/TokenGenerator';
import { TokenVerifier } from './application/ports/out/TokenVerifier';
import { AuthConfig, loadAuthConfig } from './infrastructure/config/AuthConfig';
import { JwtAuthGuard } from './infrastructure/web/guards/JwtAuthGuard';
import { PasswordHasher } from './application/ports/out/PasswordHasher';
import { AuthController } from './infrastructure/web/AuthController';
import { JwtTokenGenerator } from './infrastructure/security/JwtTokenGenerator';
import { PasswordHasherAdapter } from './infrastructure/security/PasswordHasher';
import { GetUserByEmailAdapter } from './infrastructure/mediators/GetUserByEmail';
import { UsersModule } from '../user/module';

@Module({
	imports: [UsersModule, JwtModule.register({})],
	providers: [
		SignInUseCase,
		GetCurrentUserUseCase,
		JwtAuthGuard,
		// La fábrica corre al arrancar: sin JWT_SECRET y duración válidos la API no levanta.
		{ provide: AuthConfig, useFactory: () => loadAuthConfig(process.env) },
		GetUserByEmailAdapter,
		{ provide: TokenGenerator, useClass: JwtTokenGenerator },
		{ provide: TokenVerifier, useExisting: TokenGenerator },
		{ provide: PasswordHasher, useClass: PasswordHasherAdapter },
	],
	controllers: [AuthController],
})
export class AuthModule {}
