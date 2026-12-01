"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PacksModule = void 0;
const common_1 = require("@nestjs/common");
const upload_module_1 = require("../upload/upload.module");
const packs_service_1 = require("./packs.service");
const packs_controller_1 = require("./packs.controller");
const pack_products_service_1 = require("./pack-products.service");
const pack_products_controller_1 = require("./pack-products.controller");
let PacksModule = class PacksModule {
};
exports.PacksModule = PacksModule;
exports.PacksModule = PacksModule = __decorate([
    (0, common_1.Module)({
        imports: [upload_module_1.UploadModule],
        controllers: [packs_controller_1.PacksController, pack_products_controller_1.PackProductsController],
        providers: [packs_service_1.PacksService, pack_products_service_1.PackProductsService],
        exports: [packs_service_1.PacksService, pack_products_service_1.PackProductsService],
    })
], PacksModule);
//# sourceMappingURL=packs.module.js.map