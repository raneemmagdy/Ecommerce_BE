import { BadRequestException, ConflictException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { FilterQuery, Types } from 'mongoose';
import { OrderDocumentType, ProductDocumentType, UserDocumentType } from 'src/DB/Models';
import { CreateProductDto, RateProductDto, SearchQueryDto, updateProductDto } from './DTO/product.dto';
import { FileUploadService } from 'src/Common/Services';
import { BrandRepository, CategoryRepository, OrderRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import slugify from 'slugify';
import { OrderStatusTypes, UserRoles } from 'src/Common/Types';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class ProductService {
  constructor(
    private readonly _brandRepository: BrandRepository,
    private readonly _categoryRepository: CategoryRepository,
    private readonly _subCategoryRepository: SubCategoryRepository,
    private readonly _fileUploadService: FileUploadService,
    private readonly _productRepository: ProductRepository,
    private readonly _orderRepository: OrderRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) { }
  //============================================================================createProduct
  async createProduct(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, body: CreateProductDto, files: { productImage?: Express.Multer.File[]; productGallery?: Express.Multer.File[] }
  ) {
    try {
      const { productName, description, colors, stock, originalPrice, discountPercent, productSize, productStatus, quantity } = body;

      const category = await this._categoryRepository.findOne({ _id: categoryId });
      if (!category) throw new NotFoundException('Category not found.');

      const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
      if (!subCategory) throw new NotFoundException('SubCategory not found.');
      if (String(subCategory.category) !== String(categoryId)) {
        throw new ConflictException('SubCategory does not belong to the specified Category.');
      }

      const brand = await this._brandRepository.findOne({ _id: brandId });
      if (!brand) throw new NotFoundException('Brand not found.');
      if (
        String(brand.category) !== String(categoryId) ||
        String(brand.subCategory) !== String(subCategoryId)
      ) {
        throw new ConflictException('Brand does not belong to the specified Category/SubCategory.');
      }



      const folderId = String(Math.floor(Math.random() * (999999 * 100000) + 1000000))
      const baseFolder = `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}/product/${folderId}`;

      let uploadedProductImage = {};
      if (files?.productImage?.[0]) {
        const { public_id, secure_url } = await this._fileUploadService.uploadFile(files.productImage[0], {
          folder: baseFolder
        });
        uploadedProductImage = { public_id, secure_url }
      } else {
        throw new BadRequestException('Product image is required.');
      }

      let uploadedGallery: { public_id: string, secure_url: string }[] = [];
      if (files?.productGallery?.length) {
        uploadedGallery = await this._fileUploadService.uploadFiles(files.productGallery, { folder: baseFolder + '/gallery' });
      }
      const finalPrice = originalPrice - (originalPrice * ((discountPercent || 0) / 100));
      const newProduct = await this._productRepository.create({
        productName: productName.toLowerCase(),
        description,
        productSlug: slugify(productName, { lower: true, trim: true, replacement: '-' }),
        addedBy: user._id,
        category: categoryId,
        subCategory: subCategoryId,
        brand: brandId,
        folderId,
        colors,
        stock,
        originalPrice,
        discountPercent,
        finalPrice,
        productSize,
        productStatus,
        productImage: uploadedProductImage,
        productGallery: uploadedGallery,
        quantity,
      });

      return {
        message: 'Product created successfully.',
        product: newProduct
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  //============================================================================updateProduct
  async updateProduct(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, productId: Types.ObjectId, body: updateProductDto, files: { productImage?: Express.Multer.File[]; productGallery?: Express.Multer.File[] }) {
    try {
      const { productName, description, colors, stock, originalPrice, discountPercent, productSize, productStatus, quantity } = body;
      const product = await this._productRepository.findOne({ _id: productId });

      if (!product) {
        throw new NotFoundException('Product not found.');
      }

      if (String(product.addedBy) !== String(user._id)) {
        throw new ForbiddenException('You are not allowed to update this product.');
      }
      const category = await this._categoryRepository.findOne({ _id: categoryId });
      if (!category) throw new NotFoundException('Category not found.');

      const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
      if (!subCategory) throw new NotFoundException('SubCategory not found.');
      if (String(subCategory.category) !== String(categoryId)) {
        throw new ConflictException('SubCategory does not belong to the specified Category.');
      }

      const brand = await this._brandRepository.findOne({ _id: brandId });
      if (!brand) throw new NotFoundException('Brand not found.');
      if (
        String(brand.category) !== String(categoryId) ||
        String(brand.subCategory) !== String(subCategoryId)
      ) {
        throw new ConflictException('Brand does not belong to the specified Category/SubCategory.');
      }



      const baseFolder = `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}/product/${product.folderId}`;
      if (productName) {
        if (product.productName.toLowerCase() == productName.toLowerCase()) {
          throw new ConflictException('Same product name , please change it to update');
        }
        product.productName = productName
        product.productSlug = slugify(productName, { lower: true, trim: true, replacement: '-' })
      }
      if (description) {
        product.description = description
      }
      if (colors) {
        product.colors = colors
      }

      if (productSize) {
        product.productSize = productSize
      }

      if (productStatus) {
        product.productStatus = productStatus
      }

      if (files?.productImage?.[0]) {
        await this._fileUploadService.destroyFile(product.productImage['public_id']);
        const { public_id, secure_url } = await this._fileUploadService.uploadFile(files.productImage[0], {
          folder: baseFolder
        });
        product.productImage = { public_id, secure_url }
      }


      if (files?.productGallery?.length) {
        await this._fileUploadService.destroyFolder(baseFolder + '/gallery')
        product.productGallery = await this._fileUploadService.uploadFiles(files.productGallery, { folder: baseFolder + '/gallery' });
      }

      if (originalPrice && discountPercent) {
        product.finalPrice = originalPrice - (originalPrice * ((discountPercent || 0) / 100))
        product.discountPercent = discountPercent
        product.originalPrice = originalPrice
      } else if (originalPrice) {
        product.finalPrice = originalPrice - (originalPrice * ((product.discountPercent || 0) / 100))
        product.originalPrice = originalPrice
      } else {
        product.finalPrice = product.originalPrice - (product.originalPrice * ((discountPercent || 0) / 100));
        product.discountPercent = discountPercent
      }



      if (quantity) {
        product.quantity = quantity
      }
      if (stock) {
        if (stock > quantity) {
          throw new BadRequestException('Stock should be less than quantity')
        }
        product.stock = stock
      }
      await product.save()
      return {
        message: 'Product Updated successfully.',
        product
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  //============================================================================getProductById
  async getProductById(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, productId: Types.ObjectId
  ) {
    try {
      const product = await this._productRepository.findOne({
        _id: productId,
        category: categoryId,
        subCategory: subCategoryId,
        brand: brandId,
      })


      if (!product) {
        throw new NotFoundException('Product not found');
      }

      return { message: 'Product retrieved successfully', product };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  //============================================================================getAllProducts
  async getAllProducts(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, query: SearchQueryDto) {
    try {

      const category = await this._categoryRepository.findOne({ _id: categoryId });
      if (!category) throw new NotFoundException('Category not found.');

      const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
      if (!subCategory) throw new NotFoundException('SubCategory not found.');
      if (String(subCategory.category) !== String(categoryId)) {
        throw new ConflictException('SubCategory does not belong to the specified Category.');
      }

      const brand = await this._brandRepository.findOne({ _id: brandId });
      if (!brand) throw new NotFoundException('Brand not found.');
      if (
        String(brand.category) !== String(categoryId) ||
        String(brand.subCategory) !== String(subCategoryId)
      ) {
        throw new ConflictException('Brand does not belong to the specified Category/SubCategory.');
      }
      const { productName, select, sort, page } = query
      let objectFilter: FilterQuery<ProductDocumentType> = { brand: brandId }
      if (productName) {
        objectFilter = {
          $or: [
            { productName: { $regex: productName, $options: 'i' } },
            { productSlug: { $regex: productName, $options: 'i' } },
          ]
        }
      }

       const products=await this._productRepository.find({
          filter: objectFilter,
          populate: [{ path: 'category' }, { path: 'subCategory' }, { path: 'brand' }],
          sort,
          select,
          page
        });

  
      return {
        message: 'Products retrieved successfully.',
        products
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  //============================================================================getAllProducts
  async getAllProductsUsingCaching(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, query: SearchQueryDto) {
    try {

      const category = await this._categoryRepository.findOne({ _id: categoryId });
      if (!category) throw new NotFoundException('Category not found.');

      const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
      if (!subCategory) throw new NotFoundException('SubCategory not found.');
      if (String(subCategory.category) !== String(categoryId)) {
        throw new ConflictException('SubCategory does not belong to the specified Category.');
      }

      const brand = await this._brandRepository.findOne({ _id: brandId });
      if (!brand) throw new NotFoundException('Brand not found.');
      if (
        String(brand.category) !== String(categoryId) ||
        String(brand.subCategory) !== String(subCategoryId)
      ) {
        throw new ConflictException('Brand does not belong to the specified Category/SubCategory.');
      }
      const { productName, select, sort, page } = query
      let objectFilter: FilterQuery<ProductDocumentType> = { brand: brandId }
      if (productName) {
        objectFilter = {
          $or: [
            { productName: { $regex: productName, $options: 'i' } },
            { productSlug: { $regex: productName, $options: 'i' } },
          ]
        }
      }
      let products= await this.cacheManager.get('products')
      if(!products){
        products=await this._productRepository.find({
          filter: objectFilter,
          populate: [{ path: 'category' }, { path: 'subCategory' }, { path: 'brand' }],
          sort,
          select,
          page
        });
        await this.cacheManager.set('products',products)
  
      }
  
      return {
        message: 'Products retrieved successfully.',
        products
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  //============================================================================deleteProduct
  async deleteProduct(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, productId: Types.ObjectId) {
    try {
      const category = await this._categoryRepository.findOne({ _id: categoryId });
      if (!category) {
        throw new NotFoundException('Category not found.');
      }

      const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
      if (!subCategory) {
        throw new NotFoundException('SubCategory not found.');
      }

      if (String(subCategory.category) !== String(categoryId)) {
        throw new ConflictException('SubCategory does not belong to the specified Category.');
      }

      const brand = await this._brandRepository.findOne({ _id: brandId });
      if (!brand) {
        throw new NotFoundException('Brand not found.');
      }

      if (String(brand.category) !== String(categoryId) || String(brand.subCategory) !== String(subCategoryId)) {
        throw new ConflictException('Brand does not belong to the specified Category and SubCategory.');
      }

      const product = await this._productRepository.findOne({ _id: productId });
      if (!product) {
        throw new NotFoundException('Product not found.');
      }

      if (String(product.addedBy) !== String(user._id) && user.role !== UserRoles.admin) {
        throw new ForbiddenException('You are not allowed to delete this product.');
      }

      if (product.productImage['public_id']) {
        await this._fileUploadService.destroyFile(product.productImage['public_id']);
      }

      if (product.productGallery?.length) {
        await this._fileUploadService.destroyFolder(`${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}/product/${product.folderId}` + '/gallery')
      }

      const deletedProduct = await this._productRepository.findOneAndDelete({ _id: productId });

      return {
        message: 'Product and associated files deleted successfully.',
        product: deletedProduct
      };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  //============================================================================rateProduct
  async rateProduct(
    user: UserDocumentType,
    categoryId: Types.ObjectId,
    subCategoryId: Types.ObjectId,
    brandId: Types.ObjectId,
    productId: Types.ObjectId,
    body: RateProductDto,
  ){
    try {
      const { rate } = body;

      const product = await this._productRepository.findById(productId);
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (product.category.toString()!=categoryId.toString()) {
        throw new ConflictException('Product does not belong to the specified category');
      }
      if (product.subCategory.toString()!=subCategoryId.toString()) {
        throw new ConflictException('Product does not belong to the specified subcategory');
      }
      if (product.brand.toString()!=brandId.toString()) {
        throw new ConflictException('Product does not belong to the specified brand');
      }

      if (product.ratedBy.some((id) => id.equals(user._id))) {
        throw new BadRequestException('You have already rated this product');
      }

      const hasPurchased = await this.hasUserPurchasedProduct(user._id, productId);
      if (!hasPurchased) {
        throw new BadRequestException(
          'Only users who purchased this product in a delivered or paid order can rate it',
        );
      }


      product.productRate.push(rate);
      product.ratedBy.push(user._id);

      const totalRates = product.productRate.length;
      const sumRates = product.productRate.reduce((acc, curr) => acc + curr, 0);
      product.productRateAvg = totalRates > 0 ? sumRates / totalRates : 0;

      const updatedProduct = await this._productRepository.findOneAndUpdate(
        { _id: product._id },
        {
          productRate: product.productRate,
          ratedBy: product.ratedBy,
          productRateAvg: product.productRateAvg,
        },
      );

      if (!updatedProduct) {
        throw new BadRequestException('Failed to update product rating');
      }

      return {
        message: 'Products Rated successfully.',
        product: updatedProduct
      }
    } catch (error) {
      throw new InternalServerErrorException((error as unknown as Error).message);

    }
  }

  public async hasUserPurchasedProduct(
    userId: Types.ObjectId,
    productId: Types.ObjectId,
  ): Promise<boolean> {
    const orders = await this._orderRepository.find({
      filter: {
        userId,
        status: {
          $in: [OrderStatusTypes.DELIVERED, OrderStatusTypes.PAID],
        },
      },
      populate: [
        {
          path: 'cartId',
          populate: { path: 'products.productId' },
        },
      ],
    });

    return orders?.['result'].some((order: OrderDocumentType) => {
      const cart = order.cartId;
      return cart?.['products']?.some((cartProduct) =>
        cartProduct.productId?._id.equals(productId),
      );
    });
  }
}
