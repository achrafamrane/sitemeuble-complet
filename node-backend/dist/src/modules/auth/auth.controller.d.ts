import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    getUserProfile(authHeader: string): Promise<{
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
    refreshToken(authHeader?: string, bodyToken?: string): Promise<{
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
