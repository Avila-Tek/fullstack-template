import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { TokenPayload } from '../../../application/ports/out/TokenGenerator';
import { AuthenticatedRequest } from '../guards/JwtAuthGuard';

export function readSession(context: ExecutionContext): TokenPayload {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

  // Solo ocurre si la ruta usa el decorador sin JwtAuthGuard.
  if (!request.session) {
    throw new UnauthorizedException('Missing access token');
  }

  return request.session;
}

export const CurrentSession = createParamDecorator(
  (_data: unknown, context: ExecutionContext): TokenPayload =>
    readSession(context)
);
