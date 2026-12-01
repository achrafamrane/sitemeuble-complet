import { PrismaService } from '../../prisma/prisma.service';
export declare class OrderItemsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    toOrderItemDTO(item: any): {
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    };
    getAll(): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }[]>;
    getById(id: string | number | bigint): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }>;
    getByOrderId(orderId: string | number | bigint): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }[]>;
    getByOrderIdWithDetails(orderId: string | number | bigint): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }[]>;
    getByProductId(productId: string | number | bigint): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }[]>;
    create(data: any): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }>;
    updateQuantity(id: string | number | bigint, quantity: number): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }>;
    updateUnitPrice(id: string | number | bigint, unitPrice: number): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        productImage: any;
        packId: number;
        packName: any;
        packImage: any;
        selectedColor: any;
        product: {
            id: number;
            name: any;
            price: number;
            description: any;
            image: any;
        };
        pack: {
            id: number;
            name: any;
            packPrice: number;
            image: any;
        };
    }>;
    delete(id: string | number | bigint): Promise<void>;
    deleteAllFromOrder(orderId: string | number | bigint): Promise<void>;
    deleteProductFromOrder(orderId: string | number | bigint, productId: string | number | bigint): Promise<void>;
    isProductInOrder(orderId: string | number | bigint, productId: string | number | bigint): Promise<boolean>;
    getCountByOrder(orderId: string | number | bigint): Promise<number>;
    getTotalQuantityByProduct(productId: string | number | bigint): Promise<number>;
    getTotalValueByOrder(orderId: string | number | bigint): Promise<number>;
    getTotalValueByProduct(productId: string | number | bigint): Promise<number>;
    getTopSellingProducts(limit?: number): Promise<any[]>;
    getTopSellingPacks(limit?: number): Promise<any[]>;
}
