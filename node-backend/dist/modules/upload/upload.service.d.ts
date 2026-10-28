import { ConfigService } from '@nestjs/config';
export declare class UploadService {
    private readonly configService;
    private readonly uploadDir;
    private readonly port;
    constructor(configService: ConfigService);
    formatFileResponse(file: Express.Multer.File, subfolder: string): {
        url: string;
        path: string;
        filename: string;
        size: number;
        contentType: string;
    };
    deleteFile(filePath: string): {
        message: string;
        path?: undefined;
    } | {
        message: string;
        path: string;
    };
}
