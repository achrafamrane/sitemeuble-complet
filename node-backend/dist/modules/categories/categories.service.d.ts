import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
export declare class CategoriesService {
    private readonly prisma;
    private readonly uploadService;
    constructor(prisma: PrismaService, uploadService: UploadService);
    private generateSlug;
    getAllCategories(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getCategoriesOrderedByProductCount(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getCategoryById(id: string | number | bigint): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    getCategoryBySlug(slug: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    searchCategories(query: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    createCategory(data: any): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    updateCategory(id: string | number | bigint, data: any): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deleteCategory(id: string | number | bigint): Promise<void>;
    getCategoriesCount(): Promise<number>;
    getActiveCategories(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getInactiveCategories(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getActiveCategoriesOrderedByProductCount(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getActiveCategoryBySlug(slug: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    searchActiveCategories(query: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    toggleCategoryStatus(id: string | number | bigint): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    activateCategory(id: string | number | bigint): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deactivateCategory(id: string | number | bigint): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    getActiveCategoriesCount(): Promise<number>;
    getInactiveCategoriesCount(): Promise<number>;
    updateAllCategoryProductCounts(): Promise<void>;
}
