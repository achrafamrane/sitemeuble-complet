import { OrderItemsService } from './order-items.service';
export declare class OrderItemsController {
    private readonly orderItemsService;
    constructor(orderItemsService: OrderItemsService);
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
    getTopSelling(limit?: string): Promise<any[]>;
    getTopSellingPacks(limit?: string): Promise<any[]>;
    getByOrderId(orderId: string): Promise<{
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
    getByOrderIdWithDetails(orderId: string): Promise<{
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
    getByProductId(productId: string): Promise<{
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
    isProductInOrder(orderId: string, productId: string): Promise<{
        orderId: string;
        productId: string;
        exists: boolean;
    }>;
    getCountByOrder(orderId: string): Promise<{
        orderId: string;
        count: number;
        itemCount: number;
    }>;
    getTotalQuantityByProduct(productId: string): Promise<{
        productId: string;
        totalQuantity: number;
    }>;
    getTotalValueByOrder(orderId: string): Promise<{
        orderId: string;
        totalValue: number;
    }>;
    getTotalValueByProduct(productId: string): Promise<{
        productId: string;
        totalValue: number;
    }>;
    getById(id: string): Promise<{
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
    updateQuantity(id: string, quantity: string): Promise<{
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
    updateUnitPrice(id: string, unitPrice: string): Promise<{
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
    update(id: string, data: any): Promise<{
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
    deleteAllFromOrder(orderId: string): Promise<void>;
    deleteProductFromOrder(orderId: string, productId: string): Promise<void>;
    delete(id: string): Promise<void>;
}
