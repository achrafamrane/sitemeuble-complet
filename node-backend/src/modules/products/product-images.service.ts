import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductImagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  async getAll() {
    return this.prisma.productImage.findMany();
  }

  async getById(id: string | number | bigint) {
    const img = await this.prisma.productImage.findUnique({
      where: { id: BigInt(id) },
    });
    if (!img) throw new NotFoundException(`Product image ${id} not found`);
    return img;
  }

  async getByProductId(productId: string | number | bigint) {
    return this.prisma.productImage.findMany({
      where: { productId: BigInt(productId) },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getPrimaryByProductId(productId: string | number | bigint) {
    const img = await this.prisma.productImage.findFirst({
      where: { productId: BigInt(productId), isPrimary: true },
    });
    return img || null;
  }

  async getAllPrimary() {
    return this.prisma.productImage.findMany({
      where: { isPrimary: true },
    });
  }

  async create(data: any) {
    const image = await this.prisma.productImage.create({
      data: {
        imageUrl: data.imageUrl,
        isPrimary: data.isPrimary || false,
        sortOrder: data.sortOrder || 0,
        productId: BigInt(data.productId),
      },
    });

    if (data.isPrimary) {
      // update main image on product
      await this.prisma.product.update({
        where: { id: BigInt(data.productId) },
        data: { image: data.imageUrl },
      });
      // reset other images isPrimary to false
      await this.prisma.productImage.updateMany({
        where: { productId: BigInt(data.productId), id: { not: image.id } },
        data: { isPrimary: false },
      });
    }

    return image;
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);
    return this.prisma.productImage.update({
      where: { id: BigInt(id) },
      data: {
        imageUrl: data.imageUrl,
        isPrimary: data.isPrimary,
        sortOrder: data.sortOrder,
      },
    });
  }

  async setPrimary(id: string | number | bigint) {
    const img = await this.getById(id);
    await this.prisma.productImage.updateMany({
      where: { productId: img.productId },
      data: { isPrimary: false },
    });
    const updated = await this.prisma.productImage.update({
      where: { id: BigInt(id) },
      data: { isPrimary: true },
    });
    await this.prisma.product.update({
      where: { id: img.productId },
      data: { image: img.imageUrl },
    });
    return updated;
  }

  async delete(id: string | number | bigint) {
    const img = await this.getById(id);
    await this.prisma.productImage.delete({
      where: { id: BigInt(id) },
    });
    if (img && img.imageUrl) {
      try {
        this.uploadService.deleteFile(img.imageUrl);
      } catch (err) {
        console.error(`Failed to delete image file ${img.imageUrl}:`, err);
      }
    }
  }

  async deleteByProductId(productId: string | number | bigint) {
    const images = await this.prisma.productImage.findMany({
      where: { productId: BigInt(productId) },
    });
    await this.prisma.productImage.deleteMany({
      where: { productId: BigInt(productId) },
    });
    for (const img of images) {
      if (img.imageUrl) {
        try {
          this.uploadService.deleteFile(img.imageUrl);
        } catch (err) {
          console.error(`Failed to delete image file ${img.imageUrl}:`, err);
        }
      }
    }
  }

  async countByProductId(productId: string | number | bigint) {
    return this.prisma.productImage.count({
      where: { productId: BigInt(productId) },
    });
  }

  async uploadImages(productId: string | number | bigint, files: Express.Multer.File[], setFirstAsPrimary = true) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Please select at least one file to upload');
    }

    const prodId = BigInt(productId);
    const product = await this.prisma.product.findUnique({
      where: { id: prodId },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    const existingImages = await this.prisma.productImage.findMany({
      where: { productId: prodId },
      orderBy: { sortOrder: 'asc' },
    });

    const maxSortOrder = existingImages.reduce((max, img) => Math.max(max, img.sortOrder || 0), 0);
    const existingPrimary = existingImages.find((img) => img.isPrimary);

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const createdImages: any[] = [];
    let shouldSetMainProductImage = false;
    let firstImageUrl = '';

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const imageUrl = `${baseUrl}/uploads/products/${file.filename}`;
      if (i === 0) {
        firstImageUrl = imageUrl;
      }

      const isPrimary = i === 0 && setFirstAsPrimary && !existingPrimary ? true : false;
      if (isPrimary) {
        shouldSetMainProductImage = true;
      }

      const created = await this.prisma.productImage.create({
        data: {
          productId: prodId,
          imageUrl,
          isPrimary,
          sortOrder: maxSortOrder + i + 1,
        },
      });
      createdImages.push(created);
    }

    if (shouldSetMainProductImage || !product.image || product.image.includes('placeholder')) {
      await this.prisma.product.update({
        where: { id: prodId },
        data: { image: firstImageUrl },
      });
    }

    return {
      message: `Successfully uploaded and associated ${createdImages.length} images`,
      productId: Number(productId),
      imageCount: createdImages.length,
      images: createdImages,
    };
  }

  async uploadSingleImage(productId: string | number | bigint, file: Express.Multer.File, isPrimary = false, sortOrder?: number) {
    if (!file) {
      throw new BadRequestException('Please select a file to upload');
    }

    const prodId = BigInt(productId);
    const product = await this.prisma.product.findUnique({
      where: { id: prodId },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const imageUrl = `${baseUrl}/uploads/products/${file.filename}`;

    if (isPrimary) {
      await this.prisma.productImage.updateMany({
        where: { productId: prodId },
        data: { isPrimary: false },
      });
      await this.prisma.product.update({
        where: { id: prodId },
        data: { image: imageUrl },
      });
    }

    const created = await this.prisma.productImage.create({
      data: {
        productId: prodId,
        imageUrl,
        isPrimary,
        sortOrder: sortOrder !== undefined ? sortOrder : 0,
      },
    });

    return {
      message: 'Successfully uploaded and associated image',
      productId: Number(productId),
      image: created,
    };
  }

  async updateImageFile(imageId: string | number | bigint, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Please select a file to upload');
    const imgId = BigInt(imageId);
    const image = await this.prisma.productImage.findUnique({
      where: { id: imgId },
      include: { product: true },
    });
    if (!image) throw new NotFoundException(`Product image with ID ${imageId} not found`);

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const newImageUrl = `${baseUrl}/uploads/products/${file.filename}`;

    const updated = await this.prisma.productImage.update({
      where: { id: imgId },
      data: { imageUrl: newImageUrl },
    });

    if (image.isPrimary) {
      await this.prisma.product.update({
        where: { id: image.productId },
        data: { image: newImageUrl },
      });
    }

    return {
      message: 'Successfully updated image file',
      image: updated,
    };
  }

  async replacePrimaryImage(productId: string | number | bigint, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Please select a file to upload');
    const prodId = BigInt(productId);
    const product = await this.prisma.product.findUnique({
      where: { id: prodId },
    });
    if (!product) throw new NotFoundException(`Product with ID ${productId} not found`);

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const newImageUrl = `${baseUrl}/uploads/products/${file.filename}`;

    // Reset current primary images
    await this.prisma.productImage.updateMany({
      where: { productId: prodId },
      data: { isPrimary: false },
    });

    const primaryImage = await this.prisma.productImage.findFirst({
      where: { productId: prodId, isPrimary: true },
    });

    let savedImage: any;
    if (primaryImage) {
      savedImage = await this.prisma.productImage.update({
        where: { id: primaryImage.id },
        data: { imageUrl: newImageUrl, isPrimary: true },
      });
    } else {
      savedImage = await this.prisma.productImage.create({
        data: {
          productId: prodId,
          imageUrl: newImageUrl,
          isPrimary: true,
          sortOrder: 0,
        },
      });
    }

    await this.prisma.product.update({
      where: { id: prodId },
      data: { image: newImageUrl },
    });

    return {
      message: 'Successfully replaced/created primary image',
      productId: Number(productId),
      image: savedImage,
    };
  }
}
