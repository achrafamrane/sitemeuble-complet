"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetaPixelsModule = void 0;
const common_1 = require("@nestjs/common");
const meta_pixels_service_1 = require("./meta-pixels.service");
const meta_pixels_controller_1 = require("./meta-pixels.controller");
let MetaPixelsModule = class MetaPixelsModule {
};
exports.MetaPixelsModule = MetaPixelsModule;
exports.MetaPixelsModule = MetaPixelsModule = __decorate([
    (0, common_1.Module)({
        controllers: [meta_pixels_controller_1.MetaPixelsController],
        providers: [meta_pixels_service_1.MetaPixelsService],
        exports: [meta_pixels_service_1.MetaPixelsService],
    })
], MetaPixelsModule);
//# sourceMappingURL=meta-pixels.module.js.map