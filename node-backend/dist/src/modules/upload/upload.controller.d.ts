import { UploadService } from './upload.service';
export declare class UploadController {
    private readonly uploadService;
    constructor(uploadService: UploadService);
    uploadLogo(file: Express.Multer.File): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    uploadCategory(file: Express.Multer.File): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    uploadCategoryIcon(file: Express.Multer.File): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    uploadPack(file: Express.Multer.File): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    uploadProduct(file: Express.Multer.File): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    uploadProducts(files: Array<Express.Multer.File>): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    }[];
    deleteFile(filePath?: string, bodyPath?: string): {
        message: string;
        path?: undefined;
    } | {
        message: string;
        path: string;
    };
}
