"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientServiceModule = void 0;
const common_1 = require("@nestjs/common");
const upload_module_1 = require("../upload/upload.module");
const client_service_service_1 = require("./client-service.service");
const client_service_controller_1 = require("./client-service.controller");
const settings_controller_1 = require("./settings.controller");
let ClientServiceModule = class ClientServiceModule {
};
exports.ClientServiceModule = ClientServiceModule;
exports.ClientServiceModule = ClientServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [upload_module_1.UploadModule],
        controllers: [client_service_controller_1.ClientServiceController, settings_controller_1.SettingsController],
        providers: [client_service_service_1.ClientServiceService],
        exports: [client_service_service_1.ClientServiceService],
    })
], ClientServiceModule);
//# sourceMappingURL=client-service.module.js.map