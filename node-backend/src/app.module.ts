import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { PacksModule } from './modules/packs/packs.module';
import { OrdersModule } from './modules/orders/orders.module';
import { WilayasModule } from './modules/wilayas/wilayas.module';
import { DeliveryCompaniesModule } from './modules/delivery-companies/delivery-companies.module';
import { DeliveryPricesModule } from './modules/delivery-prices/delivery-prices.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { ClientServiceModule } from './modules/client-service/client-service.module';
import { HeroImagesModule } from './modules/hero-images/hero-images.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { UploadModule } from './modules/upload/upload.module';
import { PdfModule } from './modules/pdf/pdf.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    PacksModule,
    OrdersModule,
    WilayasModule,
    DeliveryCompaniesModule,
    DeliveryPricesModule,
    PromotionsModule,
    ReviewsModule,
    ContactsModule,
    ClientServiceModule,
    HeroImagesModule,
    NotificationsModule,
    UploadModule,
    PdfModule,
  ],
})
export class AppModule {}
