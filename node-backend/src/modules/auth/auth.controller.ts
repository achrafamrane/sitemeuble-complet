import { Controller, Post, Get, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Authenticate user' })
  @ApiResponse({ status: 200, description: 'User authenticated successfully' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @Post('signin')
  authenticateUser(@Body() loginDto: LoginDto) {
    return this.authService.authenticateUser(loginDto);
  }

  @ApiOperation({ summary: 'Register user' })
  @ApiResponse({ status: 200, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or user already exists' })
  @Post('signup')
  registerUser(@Body() signupDto: SignupDto) {
    return this.authService.registerUser(signupDto);
  }

  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Invalid or missing token' })
  @Get('profile')
  getUserProfile(@Headers('authorization') authHeader: string) {
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is required');
    }
    const token = authHeader.replace(/^Bearer\s+/, '');
    return this.authService.getUserProfile(token);
  }

  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Access token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid or missing refresh token' })
  @Post('refresh-token')
  refreshToken(
    @Headers('authorization') authHeader?: string,
    @Body('refreshToken') bodyToken?: string,
  ) {
    const raw = authHeader || bodyToken;
    if (!raw) {
      throw new UnauthorizedException('Authorization header or refreshToken is required');
    }
    const token = raw.replace(/^Bearer\s+/, '');
    return this.authService.refreshToken(token);
  }
}
