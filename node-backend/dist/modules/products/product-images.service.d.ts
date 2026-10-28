import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
export declare class ProductImagesService {
    private readonly prisma;
    private readonly uploadService;
    constructor(prisma: PrismaService, uploadService: UploadService);
    getAll(): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getById(id: string | number | bigint): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    getByProductId(productId: string | number | bigint): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getPrimaryByProductId(productId: string | number | bigint): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    getAllPrimary(): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    create(data: any): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    setPrimary(id: string | number | bigint): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    delete(id: string | number | bigint): Promise<void>;
    deleteByProductId(productId: string | number | bigint): Promise<void>;
    countByProductId(productId: string | number | bigint): Promise<number>;
    uploadImages(productId: string | number | bigint, files: Express.Multer.File[], setFirstAsPrimary?: boolean): Promise<{
        message: string;
        productId: number;
        imageCount: number;
        images: any[];
    }>;
    uploadSingleImage(productId: string | number | bigint, file: Express.Multer.File, isPrimary?: boolean, sortOrder?: number): Promise<{
        message: string;
        productId: number;
        image: {
            id: bigint;
            sortOrder: number | null;
            imageUrl: string;
            isPrimary: boolean | null;
            productId: bigint;
        };
    }>;
    updateImageFile(imageId: string | number | bigint, file: Express.Multer.File): Promise<{
        message: string;
        image: {
            id: bigint;
            sortOrder: number | null;
            imageUrl: string;
            isPrimary: boolean | null;
            productId: bigint;
        };
    }>;
    replacePrimaryImage(productId: string | number | bigint, file: Express.Multer.File): Promise<{
        message: string;
        productId: number;
        image: any;
    }>;
}
