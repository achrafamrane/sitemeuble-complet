import { HeroImagesService } from './hero-images.service';
export declare class HeroImagesController {
    private readonly heroImagesService;
    constructor(heroImagesService: HeroImagesService);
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
    getById(id: string): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    createDirectly(data: any): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    uploadSingle(file: Express.Multer.File, queryIsPrimary?: string, bodyIsPrimary?: string | boolean, querySortOrder?: string, bodySortOrder?: string | number): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
        message: string;
        heroImage: {
            id: number;
            imageUrl: any;
            isPrimary: boolean;
            sortOrder: any;
            createdAt: any;
            updatedAt: any;
        };
    }>;
    uploadMultiple(files: Array<Express.Multer.File>, querySetFirst?: string, bodySetFirst?: string | boolean): Promise<{
        message: string;
        imageCount: number;
        images: any[];
    }>;
    reorder(body: any): Promise<any[]>;
    setPrimary(id: string): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    update(id: string, data: any): Promise<{
        id: number;
        imageUrl: any;
        isPrimary: boolean;
        sortOrder: any;
        createdAt: any;
        updatedAt: any;
    }>;
    delete(id: string): Promise<{
        success: boolean;
        message: string;
        id: number;
    }>;
    deleteAll(): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
}
