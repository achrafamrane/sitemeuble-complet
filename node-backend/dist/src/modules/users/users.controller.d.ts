import { UsersService } from './users.service';
import { AuthService } from '../auth/auth.service';
export declare class UsersController {
    private readonly usersService;
    private readonly authService;
    constructor(usersService: UsersService, authService: AuthService);
    getAllUsersPaged(page?: string, size?: string, search?: string): Promise<{
        content: any[];
        pageable: {
            pageNumber: number;
            pageSize: number;
            sort: {
                empty: boolean;
                sorted: boolean;
                unsorted: boolean;
            };
            offset: number;
            paged: boolean;
            unpaged: boolean;
        };
        totalElements: number;
        totalPages: number;
        last: boolean;
        size: number;
        number: number;
        sort: {
            empty: boolean;
            sorted: boolean;
            unsorted: boolean;
        };
        numberOfElements: number;
        first: boolean;
        empty: boolean;
    }>;
    getProfile(authHeader?: string): Promise<{
        id: number;
        username: any;
        email: any;
        firstName: any;
        lastName: any;
        active: any;
        isActive: any;
        roles: string[];
        authorities: string[];
    }>;
    checkUsername(username: string): Promise<{
        exists: boolean;
    }>;
    checkEmail(email: string): Promise<{
        exists: boolean;
    }>;
    getUserByUsername(username: string): Promise<any>;
    getAllUsers(page?: string, size?: string, search?: string): Promise<any[]> | Promise<{
        content: any[];
        pageable: {
            pageNumber: number;
            pageSize: number;
            sort: {
                empty: boolean;
                sorted: boolean;
                unsorted: boolean;
            };
            offset: number;
            paged: boolean;
            unpaged: boolean;
        };
        totalElements: number;
        totalPages: number;
        last: boolean;
        size: number;
        number: number;
        sort: {
            empty: boolean;
            sorted: boolean;
            unsorted: boolean;
        };
        numberOfElements: number;
        first: boolean;
        empty: boolean;
    }>;
    getUserById(id: string): Promise<any>;
    createUser(data: any): Promise<any>;
    updateUser(id: string, data: any): Promise<any>;
    updateStatus(id: string, bodyActive?: boolean, bodyIsActive?: boolean, queryActive?: string): Promise<any>;
    toggleStatus(id: string): Promise<any>;
    updatePassword(id: string, password?: string, newPassword?: string): Promise<any>;
    deleteUser(id: string): Promise<void>;
}
