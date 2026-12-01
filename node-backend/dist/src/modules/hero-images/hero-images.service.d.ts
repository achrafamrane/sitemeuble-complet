import { PrismaService } from '../../prisma/prisma.service';
export declare class HeroImagesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    toHeroImageDTO(img: any): {
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    };
    getAll(): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }[]>;
    getPrimary(): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    getById(id: string | number | bigint): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    create(imageUrl: string, isPrimary?: boolean, sortOrder?: number): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    setPrimary(id: string | number | bigint): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    private deletePhysicalFile;
    delete(id: string | number | bigint): Promise<{
        success: boolean;
        message: string;
        id: number;
    }>;
    deleteAll(): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    reorder(items: Array<{
        id: string | number;
        sortOrder: number;
    }>): Promise<any[]>;
}
