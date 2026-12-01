"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsModule = void 0;
const common_1 = require("@nestjs/common");
const upload_module_1 = require("../upload/upload.module");
const products_service_1 = require("./products.service");
const products_controller_1 = require("./products.controller");
const product_images_service_1 = require("./product-images.service");
const product_images_controller_1 = require("./product-images.controller");
const product_colors_service_1 = require("./product-colors.service");
const product_colors_controller_1 = require("./product-colors.controller");
let ProductsModule = class ProductsModule {
};
exports.ProductsModule = ProductsModule;
exports.ProductsModule = ProductsModule = __decorate([
    (0, common_1.Module)({
        imports: [upload_module_1.UploadModule],
        controllers: [
            products_controller_1.ProductsController,
            product_images_controller_1.ProductImagesController,
            product_colors_controller_1.ProductColorsController,
        ],
        providers: [
            products_service_1.ProductsService,
            product_images_service_1.ProductImagesService,
            product_colors_service_1.ProductColorsService,
        ],
        exports: [
            products_service_1.ProductsService,
            product_images_service_1.ProductImagesService,
            product_colors_service_1.ProductColorsService,
        ],
    })
], ProductsModule);
//# sourceMappingURL=products.module.js.map