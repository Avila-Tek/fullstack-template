import { randomUUID } from 'node:crypto';
import { UserRepository } from '../../modules/user/application/ports/out/UserRepository';
import type { NewUser } from '../../modules/user/domain/NewUser';
import { User } from '../../modules/user/domain/User';
import { UserId } from '../../modules/user/domain/value-objects/UserId';
import { UserStatus } from '../../modules/user/domain/value-objects/UserStatus';

export class InMemoryUserRepository extends UserRepository {
  private users: User[] = [];

  async create(user: NewUser): Promise<User> {
    const created = User.restore({
      id: UserId.create(randomUUID()),
      email: user.email,
      passwordHash: user.passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
    });
    this.users.push(created);
    return created;
  }

  async save(user: User): Promise<User> {
    this.users.push(user);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find((item) => item.id.value === id);
    return user ? withoutCredentials(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.findByEmailWithCredentials(email);
    return user ? withoutCredentials(user) : null;
  }

  async findByEmailWithCredentials(email: string): Promise<User | null> {
    return this.users.find((item) => item.email.value === email) ?? null;
  }

  deactivate(email: string): void {
    this.users = this.users.map((item) =>
      item.email.value === email
        ? User.restore({
            id: item.id,
            email: item.email,
            passwordHash: item.passwordHash,
            firstName: item.firstName,
            lastName: item.lastName,
            status: UserStatus.inactive(),
          })
        : item
    );
  }

  storedPasswordHash(email: string): string | null {
    const user = this.users.find((item) => item.email.value === email);
    return user?.passwordHash ?? null;
  }
}

function withoutCredentials(user: User): User {
  return User.restore({
    id: user.id,
    email: user.email,
    passwordHash: null,
    firstName: user.firstName,
    lastName: user.lastName,
    status: user.status,
  });
}
