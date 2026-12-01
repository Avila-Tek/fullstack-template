import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { TokenPayload } from '../../../application/ports/out/TokenGenerator';
import { TokenVerifier } from '../../../application/ports/out/TokenVerifier';

export interface AuthenticatedRequest extends Request {
  session?: TokenPayload;
}

const BEARER_PATTERN = /^Bearer ([^\s]+)$/;

function extractBearerToken(header: string | undefined): string | null {
  return header?.match(BEARER_PATTERN)?.[1] ?? null;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokenVerifier: TokenVerifier) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Missing access token');
    }

    request.session = await this.verify(token);
    return true;
  }

  private async verify(token: string): Promise<TokenPayload> {
    try {
      return await this.tokenVerifier.verify(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
