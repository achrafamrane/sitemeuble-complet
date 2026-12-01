import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
export declare class CategoriesService {
    private readonly prisma;
    private readonly uploadService;
    constructor(prisma: PrismaService, uploadService: UploadService);
    private generateSlug;
    getAllCategories(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getCategoriesOrderedByProductCount(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getCategoryById(id: string | number | bigint): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    getCategoryBySlug(slug: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    searchCategories(query: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    createCategory(data: any): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    updateCategory(id: string | number | bigint, data: any): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deleteCategory(id: string | number | bigint): Promise<void>;
    getCategoriesCount(): Promise<number>;
    getActiveCategories(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getInactiveCategories(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getActiveCategoriesOrderedByProductCount(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    getActiveCategoryBySlug(slug: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    searchActiveCategories(query: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
    toggleCategoryStatus(id: string | number | bigint): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    activateCategory(id: string | number | bigint): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deactivateCategory(id: string | number | bigint): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    getActiveCategoriesCount(): Promise<number>;
    getInactiveCategoriesCount(): Promise<number>;
    updateAllCategoryProductCounts(): Promise<void>;
}
