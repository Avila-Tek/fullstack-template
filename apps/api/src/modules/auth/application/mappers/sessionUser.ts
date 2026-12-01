import { AuthUser } from '../../domain/entities/AuthUser';
import { LoginUserData } from '../ports/in/SignInUseCasePort';

export function toSessionUser(user: AuthUser): LoginUserData {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    timezone: undefined,
    status: user.status.getValue(),
    createdAt: null,
    updatedAt: null,
  };
}
