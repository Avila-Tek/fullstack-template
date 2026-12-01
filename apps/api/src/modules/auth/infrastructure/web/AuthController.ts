import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import {
  authDTO,
  type TSignInResponse,
  type TSignUpResponse,
} from '@repo/schemas';
import { SignInUseCasePort } from '../../application/ports/in/SignInUseCasePort';
import { ZodApiBody, ZodApiResponse } from '../../../../shared/decorators/zodSwagger';
import { CreateUserPort } from '../../../user/application/ports/in/CreateUserPort';
import { InvalidPasswordError } from '../../../user/domain/policies/PasswordPolicy';
import { User } from '../../../user/domain/User';
import { userFromDomain } from '../../../user/infrastructure/web/dto/UserResponse';
import { SignInRequest } from './dto/SignInRequest';
import { SignUpRequest } from './dto/SignUpRequest';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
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
