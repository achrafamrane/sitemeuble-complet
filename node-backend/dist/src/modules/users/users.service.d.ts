import { PrismaService } from '../../prisma/prisma.service';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private formatUser;
    getAllUsersPaged(page?: number, size?: number, search?: string): Promise<{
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
    getAllUsers(search?: string): Promise<any[]>;
    getUserById(id: string | number | bigint): Promise<any>;
    getUserByUsername(username: string): Promise<any>;
    checkUsername(username: string): Promise<{
        exists: boolean;
    }>;
    checkEmail(email: string): Promise<{
        exists: boolean;
    }>;
    createUser(data: any): Promise<any>;
    updateUser(id: string | number | bigint, data: any): Promise<any>;
    updateStatus(id: string | number | bigint, active?: boolean): Promise<any>;
    updatePassword(id: string | number | bigint, newPassword: string): Promise<any>;
    deleteUser(id: string | number | bigint): Promise<void>;
}
