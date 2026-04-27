/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { SubCategoryController } from './subCategory.controller';
import { SubCategoryService } from './subCategory.service';
import { BrandRepository, CategoryRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import { BrandModel, CategoryModel, ProductModel, SubCategoryModel } from 'src/DB/Models';
import { FileUploadService } from 'src/Common/Services';

@Module({
  imports:[SubCategoryModel,CategoryModel,BrandModel,ProductModel],
  controllers: [SubCategoryController],
  providers: [SubCategoryService,FileUploadService,CategoryRepository,SubCategoryRepository,BrandRepository,ProductRepository]
})
export class SubCategoryModule {}
