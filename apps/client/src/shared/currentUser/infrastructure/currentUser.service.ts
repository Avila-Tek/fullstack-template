import type { CurrentUser } from '../domain/currentUser.model';
import type { CurrentUserApi, CurrentUserDto } from './currentUser.interfaces';
import { toCurrentUserDomain } from './currentUser.transform';

export class CurrentUserServiceClass {
  constructor(private api: CurrentUserApi) {}

  async getCurrentUser(): Promise<CurrentUser> {
    const result = await this.api.getCurrentUser();
    if (!result.success) {
      throw new Error(result.error);
    }
    return toCurrentUserDomain(result.data as CurrentUserDto);
  }
}
