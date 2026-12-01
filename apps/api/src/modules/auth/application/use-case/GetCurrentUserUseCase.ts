import { UnauthorizedException } from '@nestjs/common';
import { CommandBus, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { toSessionUser } from '../mappers/sessionUser';
import { GetCurrentUserUseCasePort } from '../ports/in/GetCurrentUserUseCasePort';
import { LoginUserData } from '../ports/in/SignInUseCasePort';
import { GetUserByEmailPort } from '../ports/out/GetUserByEmail';

@QueryHandler(GetCurrentUserUseCasePort)
export class GetCurrentUserUseCase
  implements IQueryHandler<GetCurrentUserUseCasePort>
{
  constructor(private readonly commandBus: CommandBus) {}

  async execute(query: GetCurrentUserUseCasePort): Promise<LoginUserData> {
    const user = await this.commandBus.execute(
      new GetUserByEmailPort(query.email)
    );

    // Un token bien firmado deja de valer si su usuario ya no existe, cambió o fue desactivado.
    if (!user || user.id !== query.userId || !user.isActive()) {
      throw new UnauthorizedException('Session is no longer valid');
    }

    return toSessionUser(user);
  }
}
