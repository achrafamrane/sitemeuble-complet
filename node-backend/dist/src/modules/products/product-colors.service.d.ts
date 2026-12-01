import { PrismaService } from '../../prisma/prisma.service';
export declare class ProductColorsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAll(): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }[]>;
    getById(id: string | number | bigint): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    getByProductId(productId: string | number | bigint): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }[]>;
    create(data: any): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        hex: string;
        id: bigint;
        name: string;
        productId: bigint;
    }>;
    delete(id: string | number | bigint): Promise<void>;
    deleteByProductId(productId: string | number | bigint): Promise<void>;
    countByProductId(productId: string | number | bigint): Promise<number>;
}
