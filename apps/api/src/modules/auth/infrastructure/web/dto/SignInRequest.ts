import { authDTO } from '@repo/schemas';
import { createZodDto } from '../../../../../shared/utils/createZodDto';

export class SignInRequest extends createZodDto(authDTO.signInInput) {}
