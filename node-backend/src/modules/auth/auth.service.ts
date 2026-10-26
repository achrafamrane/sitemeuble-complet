import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private async verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
    let cleanHash = storedHash;
    if (storedHash.startsWith('{bcrypt}')) {
      cleanHash = storedHash.replace('{bcrypt}', '');
    }
    return bcrypt.compare(plainPassword, cleanHash);
  }

  async authenticateUser(loginDto: LoginDto) {
    const emailOrUsername = loginDto.emailOrUsername || loginDto.username || loginDto.email;
    const password = loginDto.password;

    if (!emailOrUsername) {
      throw new BadRequestException('Email or username is required');
    }

    if (!password) {
      throw new BadRequestException('Password is required');
    }

    const user = await this.prisma.adminUser.findFirst({
      where: {
        OR: [
          { username: emailOrUsername },
          { email: emailOrUsername },
        ],
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await this.verifyPassword(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const payload = {
      sub: user.email,
      id: Number(user.id),
      username: user.username,
      email: user.email,
      authorities: 'ROLE_ADMIN',
      roles: ['ROLE_ADMIN'],
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('REFRESH_TOKEN_EXPIRES_IN') || '24h',
    });

    return {
      accessToken,
      token: accessToken,
      refreshToken,
      tokenType: 'Bearer',
      type: 'Bearer',
      id: Number(user.id),
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }

  async registerUser(signupDto: SignupDto) {
    const existingUsername = await this.prisma.adminUser.findUnique({
      where: { username: signupDto.username },
    });
    if (existingUsername) {
      throw new BadRequestException('Error: Username is already taken!');
    }

    const existingEmail = await this.prisma.adminUser.findUnique({
      where: { email: signupDto.email },
    });
    if (existingEmail) {
      throw new BadRequestException('Error: Email is already in use!');
    }

    const hashedPassword = await bcrypt.hash(signupDto.password, 10);

    await this.prisma.adminUser.create({
      data: {
        username: signupDto.username,
        email: signupDto.email,
        password: hashedPassword,
        firstName: signupDto.firstName,
        lastName: signupDto.lastName,
        isActive: true,
      },
    });

    return {
      message: 'User registered successfully!',
    };
  }

  async getUserProfile(token: string) {
    try {
      const decoded: any = this.jwtService.decode(token);
      if (!decoded) {
        throw new UnauthorizedException('Invalid token');
      }

      const identifier = decoded.email || decoded.username || decoded.sub;
      let user: any = null;
      if (identifier) {
        user = await this.prisma.adminUser.findFirst({
          where: {
            OR: [
              { email: identifier },
              { username: identifier },
              ...(decoded.id && !isNaN(Number(decoded.id)) ? [{ id: BigInt(decoded.id) }] : []),
            ],
          },
        });
      }

      const id = user ? Number(user.id) : (decoded.id && !isNaN(Number(decoded.id)) ? Number(decoded.id) : null);
      const username = user?.username || decoded.username || null;
      const email = user?.email || decoded.email || decoded.sub || null;

      return {
        id,
        username,
        email,
        firstName: user?.firstName || decoded.firstName || null,
        lastName: user?.lastName || decoded.lastName || null,
        active: user?.isActive ?? true,
        isActive: user?.isActive ?? true,
        roles: ['ROLE_ADMIN'],
        authorities: ['ROLE_ADMIN'],
      };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async refreshToken(token: string) {
    try {
      const payload: any = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.prisma.adminUser.findFirst({
        where: {
          OR: [
            { username: payload.username },
            { email: payload.email || payload.sub },
          ],
        },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const newPayload = {
        sub: user.email,
        id: Number(user.id),
        username: user.username,
        email: user.email,
        authorities: 'ROLE_ADMIN',
        roles: ['ROLE_ADMIN'],
      };

      const newAccessToken = this.jwtService.sign(newPayload, {
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
      });

      return {
        accessToken: newAccessToken,
        token: newAccessToken,
        refreshToken: token,
        tokenType: 'Bearer',
        type: 'Bearer',
        id: Number(user.id),
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
