"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroImagesModule = void 0;
const common_1 = require("@nestjs/common");
const hero_images_service_1 = require("./hero-images.service");
const hero_images_controller_1 = require("./hero-images.controller");
let HeroImagesModule = class HeroImagesModule {
};
exports.HeroImagesModule = HeroImagesModule;
exports.HeroImagesModule = HeroImagesModule = __decorate([
    (0, common_1.Module)({
        controllers: [hero_images_controller_1.HeroImagesController],
        providers: [hero_images_service_1.HeroImagesService],
        exports: [hero_images_service_1.HeroImagesService],
    })
], HeroImagesModule);
//# sourceMappingURL=hero-images.module.js.map