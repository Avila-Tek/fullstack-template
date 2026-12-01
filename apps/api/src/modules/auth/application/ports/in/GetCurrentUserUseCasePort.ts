import { Query } from '@nestjs/cqrs';
import { LoginUserData } from './SignInUseCasePort';

export class GetCurrentUserUseCasePort extends Query<LoginUserData> {
  constructor(
    public readonly userId: string,
    public readonly email: string
  ) {
    super();
  }
}
