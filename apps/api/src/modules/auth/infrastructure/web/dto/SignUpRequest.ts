import { authDTO, type TSignUpInput } from '@repo/schemas';
import { createZodDto } from '../../../../../shared/utils/createZodDto';
import { CreateUserDto } from '../../../../user/application/ports/in/CreateUserPort';

export class SignUpRequest extends createZodDto(authDTO.signUpInput) {
  static toDto(req: TSignUpInput): CreateUserDto {
    return {
      email: req.email,
      password: req.password,
      firstName: req.firstName ?? '',
      lastName: req.lastName ?? '',
    };
  }
}
