import { PrismaService } from '../../prisma/prisma.service';
export declare class PackProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAllPackProducts(): Promise<({
        product: {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
        pack: {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    })[]>;
    getPackProductById(id: string | number | bigint): Promise<{
        product: {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
        pack: {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    }>;
    getProductsByPackId(packId: string | number | bigint): Promise<({
        product: {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    })[]>;
    getProductsByPackIdWithDetails(packId: string | number | bigint): Promise<({
        product: {
            category: {
                name: string;
                description: string | null;
                id: bigint;
                active: boolean;
                icon: string | null;
                image: string | null;
                productCount: number | null;
                slug: string;
            };
            availableColors: {
                name: string;
                id: bigint;
                productId: bigint;
                hex: string;
            }[];
            images: {
                id: bigint;
                sortOrder: number | null;
                imageUrl: string;
                isPrimary: boolean | null;
                productId: bigint;
            }[];
        } & {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    })[]>;
    getPacksByProductId(productId: string | number | bigint): Promise<({
        pack: {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    })[]>;
    getPacksByProductIdWithDetails(productId: string | number | bigint): Promise<({
        pack: {
            deliveryCompany: {
                name: string;
                description: string | null;
                id: bigint;
                active: boolean;
                code: string | null;
                contactEmail: string | null;
                contactPhone: string | null;
                deliveryCost: number | null;
                deliveryTimeDays: number | null;
                freeDeliveryThreshold: number | null;
                website: string | null;
            };
        } & {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    })[]>;
    createPackProduct(data: any): Promise<{
        product: {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
        pack: {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    }>;
    updatePackProduct(id: string | number | bigint, data: any): Promise<{
        product: {
            name: string;
            description: string;
            id: bigint;
            active: boolean;
            image: string;
            additionalOptions: string | null;
            conditionPaiement: string;
            dimensions: string | null;
            discountPrice: import("@prisma/client/runtime/library").Decimal | null;
            doorsDrawers: string | null;
            featured: boolean | null;
            features: string | null;
            idealUse: string | null;
            inStock: boolean | null;
            material: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal | null;
            price: import("@prisma/client/runtime/library").Decimal;
            rating: import("@prisma/client/runtime/library").Decimal | null;
            reviewCount: number | null;
            specifications: string | null;
            storage: string | null;
            style: string | null;
            wardrobeType: string | null;
            categoryId: bigint;
            deliveryCompanyId: bigint | null;
        };
        pack: {
            name: string;
            description: string;
            id: bigint;
            image: string;
            features: string | null;
            originalPrice: import("@prisma/client/runtime/library").Decimal;
            deliveryCompanyId: bigint | null;
            isAvailable: boolean | null;
            packPrice: import("@prisma/client/runtime/library").Decimal;
            savings: import("@prisma/client/runtime/library").Decimal | null;
            validUntil: Date | null;
        };
    } & {
        id: bigint;
        productId: bigint;
        quantity: number | null;
        packId: bigint;
    }>;
    deletePackProduct(id: string | number | bigint): Promise<void>;
    deleteAllProductsFromPack(packId: string | number | bigint): Promise<void>;
    deleteProductFromPack(packId: string | number | bigint, productId: string | number | bigint): Promise<void>;
    isProductInPack(packId: string | number | bigint, productId: string | number | bigint): Promise<boolean>;
    getProductCountInPack(packId: string | number | bigint): Promise<number>;
    getPackCountForProduct(productId: string | number | bigint): Promise<number>;
}
