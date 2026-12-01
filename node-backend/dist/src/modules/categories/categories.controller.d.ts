import { CategoriesService } from './categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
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
    getPopularCategories(): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }[]>;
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
    getActivePopularCategories(): Promise<{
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
            id: bigint;
            active: boolean;
            name: string;
            description: string | null;
            icon: string | null;
            image: string | null;
            productCount: number | null;
            slug: string;
        };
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
    getCategoryById(id: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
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
    recalculateCounts(): Promise<{
        message: string;
    }>;
    toggleCategoryStatus(id: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    activateCategory(id: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deactivateCategory(id: string): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    updateCategory(id: string, data: any): Promise<{
        id: bigint;
        active: boolean;
        name: string;
        description: string | null;
        icon: string | null;
        image: string | null;
        productCount: number | null;
        slug: string;
    }>;
    deleteCategory(id: string): Promise<void>;
}
