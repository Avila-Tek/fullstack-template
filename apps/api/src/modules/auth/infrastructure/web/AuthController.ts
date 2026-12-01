import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  authDTO,
  type TCurrentUserResponse,
  type TSignInResponse,
  type TSignOutResponse,
  type TSignUpResponse,
} from '@repo/schemas';
import { GetCurrentUserUseCasePort } from '../../application/ports/in/GetCurrentUserUseCasePort';
import { SignInUseCasePort } from '../../application/ports/in/SignInUseCasePort';
import type { TokenPayload } from '../../application/ports/out/TokenGenerator';
import { ZodApiBody, ZodApiResponse } from '../../../../shared/decorators/zodSwagger';
import { CreateUserPort } from '../../../user/application/ports/in/CreateUserPort';
import { InvalidPasswordError } from '../../../user/domain/policies/PasswordPolicy';
import { User } from '../../../user/domain/User';
import { userFromDomain } from '../../../user/infrastructure/web/dto/UserResponse';
import { CurrentSession } from './decorators/CurrentSession';
import { SignInRequest } from './dto/SignInRequest';
import { SignUpRequest } from './dto/SignUpRequest';
import { JwtAuthGuard } from './guards/JwtAuthGuard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly createUser: CreateUserPort,
  ) {}

  @Post('/sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User sign in' })
  @ZodApiBody(authDTO.signInInput)
  @ZodApiResponse(200, authDTO.signInResponse, 'SignIn successful')
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async signIn(@Body() dto: SignInRequest): Promise<TSignInResponse> {
    const result = await this.commandBus.execute(
      new SignInUseCasePort(dto.email, dto.password),
    );

    return {
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    };
  }

  @Post('/sign-up')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'User sign up' })
  @ZodApiBody(authDTO.signUpInput)
  @ZodApiResponse(201, authDTO.signUpResponse, 'SignUp successful')
  @ApiResponse({ status: 400, description: 'Invalid input or passwords mismatch' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async signUp(@Body() dto: SignUpRequest): Promise<TSignUpResponse> {
    if (dto.password !== dto.rePassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const user = await this.registerUser(dto);

    return {
      success: true,
      data: {
        user: userFromDomain(user),
        // El template aún no tiene flujo de verificación de correo
        requiresEmailConfirmation: false,
      },
    };
  }

  @Get('/current-user')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'User of the current session' })
  @ZodApiResponse(200, authDTO.currentUserResponse, 'Current user')
  @ApiResponse({
    status: 401,
    description: 'Missing, invalid or expired access token',
  })
  async currentUser(
    @CurrentSession() session: TokenPayload,
  ): Promise<TCurrentUserResponse> {
    const user = await this.queryBus.execute(
      new GetCurrentUserUseCasePort(session.userId, session.email),
    );

    return { success: true, data: user };
  }

  @Post('/sign-out')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'User sign out' })
  @ZodApiResponse(200, authDTO.signOutResponse, 'SignOut successful')
  @ApiResponse({
    status: 401,
    description: 'Missing, invalid or expired access token',
  })
  signOut(): TSignOutResponse {
    // El JWT es sin estado: no hay nada que revocar aquí y el token sigue
    // siendo válido hasta caducar. El cliente es quien descarta la sesión.
    return { success: true };
  }

  private async registerUser(dto: SignUpRequest): Promise<User> {
    try {
      return await this.createUser.execute(SignUpRequest.toDto(dto));
    } catch (error) {
      if (error instanceof InvalidPasswordError) {
        throw new BadRequestException({
          message: 'Password validation failed',
          errors: error.errors,
        });
      }
      throw error;
    }
  }
}
