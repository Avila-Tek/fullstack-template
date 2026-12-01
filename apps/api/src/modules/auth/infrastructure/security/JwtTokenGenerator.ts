import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { z } from 'zod';
import {
  TokenGenerator,
  TokenPayload,
} from '../../application/ports/out/TokenGenerator';
import { TokenVerifier } from '../../application/ports/out/TokenVerifier';
import { AuthConfig } from '../config/AuthConfig';

const JWT_ALGORITHM = 'HS256';

const accessTokenClaims = z.object({
  sub: z.string().min(1),
  email: z.string().min(1),
});

@Injectable()
export class JwtTokenGenerator implements TokenGenerator, TokenVerifier {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: AuthConfig
  ) {}

  async generate(payload: TokenPayload): Promise<string> {
    return this.jwtService.signAsync(
      { sub: payload.userId, email: payload.email },
      {
        secret: this.config.jwtSecret,
        expiresIn: this.config.jwtExpiresInSeconds,
        algorithm: JWT_ALGORITHM,
      }
    );
  }

  async verify(token: string): Promise<TokenPayload> {
    const claims: unknown = await this.jwtService.verifyAsync(token, {
      secret: this.config.jwtSecret,
      algorithms: [JWT_ALGORITHM],
    });
    const { sub, email } = accessTokenClaims.parse(claims);

    return { userId: sub, email };
  }

  async generateRefresh(): Promise<string> {
    return new Promise((resolve) => {
      const token = JSON.stringify({ type: 'refresh' });
      resolve(token);
    });
  }
}
