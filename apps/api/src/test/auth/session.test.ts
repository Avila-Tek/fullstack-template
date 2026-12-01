import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { authDTO } from '@repo/schemas';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ZodValidationPipe } from '../../shared/pipes/zodValidationPipe';
import { compileAuthTestModule, testAuthConfig } from '../support/authTestApp';
import { InMemoryUserRepository } from '../support/inMemoryUserRepository';

const password = 'Str0ng!Passw0rd';
const email = 'session@example.com';

interface SignedInSession {
  accessToken: string;
  userId: string;
}

// Peticiones HTTP reales contra la app de Nest en memoria: es la única forma de
// comprobar que el guard está aplicado a la ruta y no solo que existe.
describe('Sesión: sign-in, current-user y sign-out por HTTP', () => {
  let app: INestApplication;
  let repository: InMemoryUserRepository;

  beforeEach(async () => {
    repository = new InMemoryUserRepository();
    const module = await compileAuthTestModule(repository);
    app = module.createNestApplication();
    app.useGlobalPipes(new ZodValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  async function signUpAndSignIn(): Promise<SignedInSession> {
    const created = await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({
        email,
        password,
        rePassword: password,
        firstName: 'Ada',
        lastName: 'Lovelace',
      })
      .expect(201);
    // El front valida estas respuestas con los schemas compartidos: deben pasar tal cual llegan por JSON.
    authDTO.signUpResponse.parse(created.body);

    const response = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email, password })
      .expect(200);
    const parsed = authDTO.signInResponse.parse(response.body);
    if (!parsed.success) throw new Error(parsed.error);

    return {
      accessToken: parsed.data.accessToken,
      userId: parsed.data.user.id,
    };
  }

  async function signToken(
    claims: Record<string, unknown>,
    secret: string,
    expiresIn: number
  ): Promise<string> {
    return new JwtService({}).signAsync(claims, { secret, expiresIn });
  }

  describe('POST /auth/sign-in', () => {
    it('devuelve el nombre y apellido reales del usuario', async () => {
      await signUpAndSignIn();

      const response = await request(app.getHttpServer())
        .post('/auth/sign-in')
        .send({ email, password })
        .expect(200);

      expect(response.body.data.user).toMatchObject({
        email,
        firstName: 'Ada',
        lastName: 'Lovelace',
        status: 'active',
      });
    });

    it('devuelve un token de acceso que es un JWT verificable con el secreto', async () => {
      const { accessToken, userId } = await signUpAndSignIn();

      const claims = await new JwtService({}).verifyAsync(accessToken, {
        secret: testAuthConfig.jwtSecret,
      });

      expect(claims).toMatchObject({ sub: userId, email });
      expect(claims.exp - claims.iat).toBe(testAuthConfig.jwtExpiresInSeconds);
    });
  });

  describe('GET /auth/current-user', () => {
    it('devuelve el usuario de la sesión con el formato de @repo/schemas', async () => {
      const { accessToken, userId } = await signUpAndSignIn();

      const response = await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(authDTO.currentUserResponse.parse(response.body)).toMatchObject({
        success: true,
        data: {
          id: userId,
          email,
          firstName: 'Ada',
          lastName: 'Lovelace',
          status: 'active',
        },
      });
      expect(JSON.stringify(response.body)).not.toMatch(/argon2|passwordHash/);
    });

    it('responde 401 sin cabecera Authorization', async () => {
      await request(app.getHttpServer()).get('/auth/current-user').expect(401);
    });

    it.each([
      ['sin esquema Bearer', (token: string) => token],
      ['con otro esquema', (token: string) => `Basic ${token}`],
      ['con Bearer vacío', () => 'Bearer '],
      ['con un token que no es un JWT', () => 'Bearer not-a-jwt'],
    ])('responde 401 %s', async (_name, buildHeader) => {
      const { accessToken } = await signUpAndSignIn();

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', buildHeader(accessToken))
        .expect(401);
    });

    it('responde 401 con el payload sin firmar que emitía la plantilla', async () => {
      const { userId } = await signUpAndSignIn();

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${JSON.stringify({ userId, email })}`)
        .expect(401);
    });

    it('responde 401 con un token firmado con otro secreto', async () => {
      const { userId } = await signUpAndSignIn();
      const token = await signToken(
        { sub: userId, email },
        'another-test-secret-not-used-anywhere-0002',
        900
      );

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });

    it('responde 401 con un token caducado', async () => {
      const { userId } = await signUpAndSignIn();
      const token = await signToken(
        { sub: userId, email },
        testAuthConfig.jwtSecret,
        -10
      );

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });

    it('responde 401 si el token es válido pero el usuario ya no existe', async () => {
      const token = await signToken(
        { sub: 'a3f1c6de-0000-4000-8000-000000000000', email: 'gone@example.com' },
        testAuthConfig.jwtSecret,
        900
      );

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });

    it('responde 401 si el token es de otro usuario con el mismo correo', async () => {
      await signUpAndSignIn();
      const token = await signToken(
        { sub: 'a3f1c6de-0000-4000-8000-000000000000', email },
        testAuthConfig.jwtSecret,
        900
      );

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });

    it('responde 401 si el usuario fue desactivado después de iniciar sesión', async () => {
      const { accessToken } = await signUpAndSignIn();
      repository.deactivate(email);

      await request(app.getHttpServer())
        .get('/auth/current-user')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
    });
  });

  describe('Swagger', () => {
    it('documenta los endpoints nuevos y marca los protegidos con bearer', () => {
      // Misma configuración que main.ts: addBearerAuth() es lo que habilita "Authorize".
      const document = SwaggerModule.createDocument(
        app,
        new DocumentBuilder().addBearerAuth().build()
      );

      const currentUser = document.paths['/auth/current-user']?.get;
      const signOut = document.paths['/auth/sign-out']?.post;
      const signIn = document.paths['/auth/sign-in']?.post;

      expect(document.components?.securitySchemes).toHaveProperty('bearer');
      expect(currentUser?.security).toEqual([{ bearer: [] }]);
      expect(signOut?.security).toEqual([{ bearer: [] }]);
      expect(signIn?.security).toBeUndefined();
      expect(Object.keys(currentUser?.responses ?? {})).toEqual(['200', '401']);
      expect(Object.keys(signOut?.responses ?? {})).toEqual(['200', '401']);
    });
  });

  describe('POST /auth/sign-out', () => {
    it('responde 200 con un cuerpo JSON de éxito', async () => {
      const { accessToken } = await signUpAndSignIn();

      const response = await request(app.getHttpServer())
        .post('/auth/sign-out')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect('Content-Type', /json/);

      expect(authDTO.signOutResponse.parse(response.body)).toEqual({
        success: true,
      });
    });

    it('responde 401 sin token', async () => {
      await request(app.getHttpServer()).post('/auth/sign-out').expect(401);
    });

    it('responde 401 con un token mal firmado', async () => {
      const token = await signToken(
        { sub: 'user-1', email },
        'another-test-secret-not-used-anywhere-0002',
        900
      );

      await request(app.getHttpServer())
        .post('/auth/sign-out')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });
  });
});
