"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const bcrypt = require("bcrypt");
let AuthService = class AuthService {
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async verifyPassword(plainPassword, storedHash) {
        let cleanHash = storedHash;
        if (storedHash.startsWith('{bcrypt}')) {
            cleanHash = storedHash.replace('{bcrypt}', '');
        }
        return bcrypt.compare(plainPassword, cleanHash);
    }
    async authenticateUser(loginDto) {
        const emailOrUsername = loginDto.emailOrUsername || loginDto.username || loginDto.email;
        const password = loginDto.password;
        if (!emailOrUsername) {
            throw new common_1.BadRequestException('Email or username is required');
        }
        if (!password) {
            throw new common_1.BadRequestException('Password is required');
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
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isMatch = await this.verifyPassword(password, user.password);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Account is disabled');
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
            expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
        });
        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN') || '24h',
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
    async registerUser(signupDto) {
        const existingUsername = await this.prisma.adminUser.findUnique({
            where: { username: signupDto.username },
        });
        if (existingUsername) {
            throw new common_1.BadRequestException('Error: Username is already taken!');
        }
        const existingEmail = await this.prisma.adminUser.findUnique({
            where: { email: signupDto.email },
        });
        if (existingEmail) {
            throw new common_1.BadRequestException('Error: Email is already in use!');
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
    async getUserProfile(token) {
        try {
            const decoded = this.jwtService.decode(token);
            if (!decoded) {
                throw new common_1.UnauthorizedException('Invalid token');
            }
            const identifier = decoded.email || decoded.username || decoded.sub;
            let user = null;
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
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid token');
        }
    }
    async refreshToken(token) {
        try {
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET'),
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
                throw new common_1.UnauthorizedException('User not found or inactive');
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
                expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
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
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map