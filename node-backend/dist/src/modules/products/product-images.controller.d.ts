import { ProductImagesService } from './product-images.service';
export declare class ProductImagesController {
    private readonly productImagesService;
    constructor(productImagesService: ProductImagesService);
    getAll(): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getAllPrimary(): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getByProductId(productId: string): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getOrderedByProductId(productId: string): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }[]>;
    getPrimaryByProductId(productId: string): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    countByProductId(productId: string): Promise<{
        productId: number;
        imageCount: number;
        count: number;
    }>;
    uploadImages(productId: string, files: Array<Express.Multer.File>, setFirstAsPrimary?: string): Promise<{
        message: string;
        productId: number;
        imageCount: number;
        images: any[];
    }>;
    uploadSingleImage(productId: string, file: Express.Multer.File, isPrimary?: string, sortOrder?: string): Promise<{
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
    updateImageFile(id: string, file: Express.Multer.File): Promise<{
        message: string;
        image: {
            id: bigint;
            sortOrder: number | null;
            imageUrl: string;
            isPrimary: boolean | null;
            productId: bigint;
        };
    }>;
    replacePrimaryImage(productId: string, file: Express.Multer.File): Promise<{
        message: string;
        productId: number;
        image: any;
    }>;
    getById(id: string): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    create(data: any): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    setPrimary(id: string): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    update(id: string, data: any): Promise<{
        id: bigint;
        sortOrder: number | null;
        imageUrl: string;
        isPrimary: boolean | null;
        productId: bigint;
    }>;
    delete(id: string): Promise<void>;
    deleteByProductId(productId: string): Promise<void>;
}
