/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { BrandModel, CategoryModel, OrderModel, ProductModel, ReviewModel, SubCategoryModel } from 'src/DB/Models';
import { BrandRepository, CategoryRepository, OrderRepository, ProductRepository, ReviewRepository, SubCategoryRepository } from 'src/DB/Repository';
import { ProductService } from '../product/product.service';
import { FileUploadService } from 'src/Common/Services';

@Module({
  imports:[ReviewModel,OrderModel,ProductModel,CategoryModel,BrandModel,SubCategoryModel],
  controllers: [ReviewController],
  providers: [ReviewService,ReviewRepository,OrderRepository,ProductRepository,ProductService,FileUploadService,CategoryRepository,SubCategoryRepository,BrandRepository],
})
export class ReviewModule {}
