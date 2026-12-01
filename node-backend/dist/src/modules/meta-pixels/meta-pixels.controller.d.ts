import { MetaPixelsService } from './meta-pixels.service';
import { CreateMetaPixelDto } from './dto/create-meta-pixel.dto';
import { UpdateMetaPixelDto } from './dto/update-meta-pixel.dto';
export declare class MetaPixelsController {
    private readonly metaPixelsService;
    constructor(metaPixelsService: MetaPixelsService);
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
