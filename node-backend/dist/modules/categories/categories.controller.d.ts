import { CategoriesService } from './categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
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
    getPopularCategories(): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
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
    getActivePopularCategories(): Promise<{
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
    getActiveCategoriesCount(): Promise<{
        activeCount: number;
    }>;
    getInactiveCategoriesCount(): Promise<{
        inactiveCount: number;
    }>;
    getCategoriesCount(): Promise<{
        count: number;
    }>;
    testCategories(): Promise<{
        success: boolean;
        count: number;
        categoriesCount: number;
        message: string;
        firstCategory: {
            name: string;
            description: string | null;
            id: bigint;
            active: boolean;
            icon: string | null;
            image: string | null;
            productCount: number | null;
            slug: string;
        };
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
    getCategoryById(id: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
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
    recalculateCounts(): Promise<{
        message: string;
    }>;
    toggleCategoryStatus(id: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    activateCategory(id: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deactivateCategory(id: string): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    updateCategory(id: string, data: any): Promise<{
        name: string;
        description: string | null;
        id: bigint;
        active: boolean;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deleteCategory(id: string): Promise<void>;
}
