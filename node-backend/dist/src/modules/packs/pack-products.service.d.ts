import { PrismaService } from '../../prisma/prisma.service';
export declare class PackProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAllPackProducts(): Promise<({
        product: {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    })[]>;
    getPackProductById(id: string | number | bigint): Promise<{
        product: {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    }>;
    getProductsByPackId(packId: string | number | bigint): Promise<({
        product: {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    })[]>;
    getProductsByPackIdWithDetails(packId: string | number | bigint): Promise<({
        product: {
            category: {
                id: bigint;
                active: boolean;
                name: string;
                description: string | null;
                icon: string | null;
                image: string | null;
                productCount: number | null;
                slug: string;
            };
            availableColors: {
                hex: string;
                id: bigint;
                name: string;
                productId: bigint;
            }[];
            images: {
                id: bigint;
                sortOrder: number | null;
                imageUrl: string;
                isPrimary: boolean | null;
                productId: bigint;
            }[];
        } & {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    })[]>;
    getPacksByProductId(productId: string | number | bigint): Promise<({
        pack: {
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    })[]>;
    getPacksByProductIdWithDetails(productId: string | number | bigint): Promise<({
        pack: {
            deliveryCompany: {
                id: bigint;
                active: boolean;
                name: string;
                website: string | null;
                description: string | null;
                code: string | null;
                contactEmail: string | null;
                contactPhone: string | null;
                deliveryCost: number | null;
                deliveryTimeDays: number | null;
                freeDeliveryThreshold: number | null;
            };
        } & {
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    })[]>;
    createPackProduct(data: any): Promise<{
        product: {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    }>;
    updatePackProduct(id: string | number | bigint, data: any): Promise<{
        product: {
            id: bigint;
            active: boolean;
            name: string;
            description: string;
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
            id: bigint;
            name: string;
            description: string;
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
        quantity: number | null;
        productId: bigint;
        packId: bigint;
    }>;
    deletePackProduct(id: string | number | bigint): Promise<void>;
    deleteAllProductsFromPack(packId: string | number | bigint): Promise<void>;
    deleteProductFromPack(packId: string | number | bigint, productId: string | number | bigint): Promise<void>;
    isProductInPack(packId: string | number | bigint, productId: string | number | bigint): Promise<boolean>;
    getProductCountInPack(packId: string | number | bigint): Promise<number>;
    getPackCountForProduct(productId: string | number | bigint): Promise<number>;
}
