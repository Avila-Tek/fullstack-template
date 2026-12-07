import type { User } from '@repo/auth';
import type { CurrentUserApi, CurrentUserDto } from './currentUser.interfaces';
import { toCurrentUserDomain } from './currentUser.transform';

export class CurrentUserServiceClass {
  constructor(private api: CurrentUserApi) {}

  async getCurrentUser(): Promise<User> {
    const result = await this.api.getCurrentUser();
    if (!result.success) {
      throw new Error(result.error);
    }
    return toCurrentUserDomain(result.data as CurrentUserDto);
  }
}
