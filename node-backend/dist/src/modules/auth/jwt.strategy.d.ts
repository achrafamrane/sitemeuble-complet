import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    private readonly prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    validate(payload: any): Promise<{
        id: bigint;
        createdAt: Date;
        email: string;
        updatedAt: Date | null;
        username: string;
        password: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
}
export {};
