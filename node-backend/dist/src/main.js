"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const app_module_1 = require("./app.module");
const transform_interceptor_1 = require("./common/transform.interceptor");
const http_exception_filter_1 = require("./common/http-exception.filter");
const path_1 = require("path");
const fs_1 = require("fs");
BigInt.prototype.toJSON = function () {
    return Number(this);
};
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const logger = new common_1.Logger('Bootstrap');
    const configService = app.get(config_1.ConfigService);
    const uploadDir = configService.get('UPLOAD_DIR') || process.env.UPLOAD_DIR;
    if (!uploadDir) {
        logger.error('CRITICAL: UPLOAD_DIR environment variable is not defined!');
        throw new Error('UPLOAD_DIR environment variable must be specified for file storage.');
    }
    const resolvedUploadDir = (0, path_1.isAbsolute)(uploadDir) ? uploadDir : (0, path_1.resolve)(process.cwd(), uploadDir);
    if (!(0, fs_1.existsSync)(resolvedUploadDir)) {
        (0, fs_1.mkdirSync)(resolvedUploadDir, { recursive: true });
        logger.log(`Created external upload directory: ${resolvedUploadDir}`);
    }
    logger.log(`📁 File storage path (UPLOAD_DIR): ${resolvedUploadDir}`);
    app.enableCors({
        origin: true,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: '*',
        credentials: true,
        maxAge: 3600,
    });
    app.useStaticAssets(resolvedUploadDir, {
        prefix: '/uploads/',
        setHeaders: (res) => {
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', '*');
            res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        },
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: false,
    }));
    app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor());
    app.useGlobalFilters(new http_exception_filter_1.AllExceptionsFilter());
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Amrane Meuble Backend API')
        .setDescription('Full REST API migrated from Spring Boot to NestJS & Prisma')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('swagger-ui.html', app, document);
    swagger_1.SwaggerModule.setup('api-docs', app, document);
    const port = process.env.PORT || 8089;
    await app.listen(port);
    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(`📚 Swagger documentation available at: http://localhost:${port}/swagger-ui.html`);
}
bootstrap();
//# sourceMappingURL=main.js.map