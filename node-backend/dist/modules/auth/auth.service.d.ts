import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly configService;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    private verifyPassword;
    authenticateUser(loginDto: LoginDto): Promise<{
        accessToken: string;
        token: string;
        refreshToken: string;
        tokenType: string;
        type: string;
        id: number;
        username: string;
        email: string;
        firstName: string;
        lastName: string;
    }>;
    registerUser(signupDto: SignupDto): Promise<{
        message: string;
    }>;
    getUserProfile(token: string): Promise<{
        id: number;
        username: any;
        email: any;
        firstName: any;
        lastName: any;
        active: any;
        isActive: any;
        roles: string[];
        authorities: string[];
    }>;
    refreshToken(token: string): Promise<{
        accessToken: string;
        token: string;
        refreshToken: string;
        tokenType: string;
        type: string;
        id: number;
        username: string;
        email: string;
        firstName: string;
        lastName: string;
    }>;
}
