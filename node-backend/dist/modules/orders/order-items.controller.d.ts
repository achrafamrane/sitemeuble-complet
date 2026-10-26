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
        packId: number;
        packName: any;
        selectedColor: any;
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
        packId: number;
        packName: any;
        selectedColor: any;
    }[]>;
    getByOrderIdWithDetails(orderId: string): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }[]>;
    getByProductId(productId: string): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }[]>;
    isProductInOrder(orderId: string, productId: string): Promise<{
        orderId: string;
        productId: string;
        exists: boolean;
    }>;
    getCountByOrder(orderId: string): Promise<{
        orderId: string;
        count: number;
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
        packId: number;
        packName: any;
        selectedColor: any;
    }>;
    create(data: any): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }>;
    updateQuantity(id: string, quantity: string): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }>;
    updateUnitPrice(id: string, unitPrice: string): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }>;
    update(id: string, data: any): Promise<{
        id: number;
        quantity: any;
        unitPrice: number;
        totalPrice: number;
        orderId: number;
        productId: number;
        productName: any;
        packId: number;
        packName: any;
        selectedColor: any;
    }>;
    delete(id: string): Promise<void>;
    deleteAllFromOrder(orderId: string): Promise<void>;
    deleteProductFromOrder(orderId: string, productId: string): Promise<void>;
}
