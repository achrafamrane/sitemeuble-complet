import { PrismaService } from '../../prisma/prisma.service';
export declare class ProductColorsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAll(): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }[]>;
    getById(id: string | number | bigint): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    getByProductId(productId: string | number | bigint): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }[]>;
    create(data: any): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        name: string;
        id: bigint;
        productId: bigint;
        hex: string;
    }>;
    delete(id: string | number | bigint): Promise<void>;
    deleteByProductId(productId: string | number | bigint): Promise<void>;
    countByProductId(productId: string | number | bigint): Promise<number>;
}
