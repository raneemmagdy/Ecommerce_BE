/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { BrandModel, CategoryModel, OrderModel, ProductModel, SubCategoryModel } from 'src/DB/Models';
import { BrandRepository, CategoryRepository, OrderRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import { FileUploadService } from 'src/Common/Services';

@Module({
  imports:[ProductModel,CategoryModel,SubCategoryModel,BrandModel,OrderModel],
  controllers: [ProductController],
  providers: [ProductService,CategoryRepository,SubCategoryRepository,BrandRepository,ProductRepository,FileUploadService,OrderRepository],
})
export class ProductModule {}
