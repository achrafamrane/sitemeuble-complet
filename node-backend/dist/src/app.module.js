"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const categories_module_1 = require("./modules/categories/categories.module");
const products_module_1 = require("./modules/products/products.module");
const packs_module_1 = require("./modules/packs/packs.module");
const orders_module_1 = require("./modules/orders/orders.module");
const wilayas_module_1 = require("./modules/wilayas/wilayas.module");
const delivery_companies_module_1 = require("./modules/delivery-companies/delivery-companies.module");
const delivery_prices_module_1 = require("./modules/delivery-prices/delivery-prices.module");
const promotions_module_1 = require("./modules/promotions/promotions.module");
const reviews_module_1 = require("./modules/reviews/reviews.module");
const contacts_module_1 = require("./modules/contacts/contacts.module");
const client_service_module_1 = require("./modules/client-service/client-service.module");
const hero_images_module_1 = require("./modules/hero-images/hero-images.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const upload_module_1 = require("./modules/upload/upload.module");
const pdf_module_1 = require("./modules/pdf/pdf.module");
const whatsapp_module_1 = require("./modules/whatsapp/whatsapp.module");
const tracking_module_1 = require("./modules/tracking/tracking.module");
const encryption_module_1 = require("./common/encryption/encryption.module");
const meta_pixels_module_1 = require("./modules/meta-pixels/meta-pixels.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            encryption_module_1.EncryptionModule,
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            categories_module_1.CategoriesModule,
            products_module_1.ProductsModule,
            packs_module_1.PacksModule,
            orders_module_1.OrdersModule,
            wilayas_module_1.WilayasModule,
            delivery_companies_module_1.DeliveryCompaniesModule,
            delivery_prices_module_1.DeliveryPricesModule,
            promotions_module_1.PromotionsModule,
            reviews_module_1.ReviewsModule,
            contacts_module_1.ContactsModule,
            client_service_module_1.ClientServiceModule,
            hero_images_module_1.HeroImagesModule,
            notifications_module_1.NotificationsModule,
            upload_module_1.UploadModule,
            pdf_module_1.PdfModule,
            whatsapp_module_1.WhatsAppModule,
            tracking_module_1.TrackingModule,
            meta_pixels_module_1.MetaPixelsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map