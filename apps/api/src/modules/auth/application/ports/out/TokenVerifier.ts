import { TokenPayload } from './TokenGenerator';

export abstract class TokenVerifier {
  // Rechaza la promesa si el token no es válido (firma, formato o caducidad).
  abstract verify(token: string): Promise<TokenPayload>;
}
