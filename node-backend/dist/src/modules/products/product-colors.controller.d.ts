import { ProductColorsService } from './product-colors.service';
export declare class ProductColorsController {
    private readonly productColorsService;
    constructor(productColorsService: ProductColorsService);
    getAll(): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }[]>;
    getByProductId(productId: string): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }[]>;
    countByProductId(productId: string): Promise<{
        productId: number;
        colorCount: number;
        count: number;
    }>;
    getById(id: string): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    create(data: any): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    update(id: string, data: any): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    delete(id: string): Promise<void>;
    deleteByProductId(productId: string): Promise<void>;
}
