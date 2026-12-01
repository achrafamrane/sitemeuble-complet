"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersModule = void 0;
const common_1 = require("@nestjs/common");
const orders_service_1 = require("./orders.service");
const orders_controller_1 = require("./orders.controller");
const order_items_service_1 = require("./order-items.service");
const order_items_controller_1 = require("./order-items.controller");
const notifications_module_1 = require("../notifications/notifications.module");
const pdf_module_1 = require("../pdf/pdf.module");
const whatsapp_module_1 = require("../whatsapp/whatsapp.module");
const tracking_module_1 = require("../tracking/tracking.module");
let OrdersModule = class OrdersModule {
};
exports.OrdersModule = OrdersModule;
exports.OrdersModule = OrdersModule = __decorate([
    (0, common_1.Module)({
        imports: [notifications_module_1.NotificationsModule, pdf_module_1.PdfModule, whatsapp_module_1.WhatsAppModule, tracking_module_1.TrackingModule],
        controllers: [orders_controller_1.OrdersController, order_items_controller_1.OrderItemsController],
        providers: [orders_service_1.OrdersService, order_items_service_1.OrderItemsService],
        exports: [orders_service_1.OrdersService, order_items_service_1.OrderItemsService],
    })
], OrdersModule);
//# sourceMappingURL=orders.module.js.map