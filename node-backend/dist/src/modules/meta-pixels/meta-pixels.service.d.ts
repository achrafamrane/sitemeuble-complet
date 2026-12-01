import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/encryption/encryption.service';
import { CreateMetaPixelDto } from './dto/create-meta-pixel.dto';
import { UpdateMetaPixelDto } from './dto/update-meta-pixel.dto';
export declare class MetaPixelsService {
    private readonly prisma;
    private readonly encryptionService;
    private readonly logger;
    constructor(prisma: PrismaService, encryptionService: EncryptionService);
    private toAdminDTO;
    findAll(): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }[]>;
    findOne(id: number): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }>;
    findDefaultActive(): Promise<{
        pixelId: string;
        accessToken: string;
        testEventCode?: string | null;
    } | null>;
    getDefaultPixelId(): Promise<string | null>;
    findActiveByPixelId(pixelId?: string | null): Promise<{
        pixelId: string;
        accessToken: string;
        testEventCode?: string | null;
    } | null>;
    create(dto: CreateMetaPixelDto): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }>;
    update(id: number, dto: UpdateMetaPixelDto): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }>;
    toggleActive(id: number): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }>;
    toggleDefault(id: number): Promise<{
        id: number;
        pixelId: any;
        label: any;
        maskedAccessToken: string;
        testEventCode: any;
        isActive: any;
        isDefault: boolean;
        createdAt: any;
        updatedAt: any;
    }>;
    delete(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
