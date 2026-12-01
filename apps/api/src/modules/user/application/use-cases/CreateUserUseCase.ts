import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '../../domain/User';
import { Email } from '../../domain/value-objects/Email';
import { UserStatus } from '../../domain/value-objects/UserStatus';
import { NewUser } from '../../domain/NewUser';
import { PasswordPolicy } from '../../domain/policies/PasswordPolicy';
import { CreateUserDto, CreateUserPort } from '../ports/in/CreateUserPort';
import { PasswordHasher } from '../ports/out/PasswordHasher';
import { UserRepository } from '../ports/out/UserRepository';

@Injectable()
export class CreateUserUseCase implements CreateUserPort {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly passwordPolicy: PasswordPolicy
  ) {}

  async execute(dto: CreateUserDto): Promise<User> {
    const email = Email.create(dto.email);
    this.passwordPolicy.validate(dto.password);

    const existing = await this.userRepository.findByEmail(email.value);
    if (existing) throw new ConflictException('User already exists');

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const newUser = NewUser.create({
      email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      status: UserStatus.active(),
    });
    return this.userRepository.create(newUser);
  }
}
