import { ProductColorsService } from './product-colors.service';
export declare class ProductColorsController {
    private readonly productColorsService;
    constructor(productColorsService: ProductColorsService);
    getAll(): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }[]>;
    getByProductId(productId: string): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }[]>;
    countByProductId(productId: string): Promise<{
        productId: number;
        colorCount: number;
        count: number;
    }>;
    getById(id: string): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    create(data: any): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    update(id: string, data: any): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    delete(id: string): Promise<void>;
    deleteByProductId(productId: string): Promise<void>;
}
