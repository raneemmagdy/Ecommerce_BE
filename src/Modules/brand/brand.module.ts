/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { BrandRepository, CategoryRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import { BrandModel, CategoryModel, ProductModel, SubCategoryModel } from 'src/DB/Models';
import { FileUploadService } from 'src/Common/Services';

@Module({
  imports:[BrandModel,CategoryModel,SubCategoryModel,ProductModel],
  controllers: [BrandController],
  providers: [BrandService, FileUploadService, CategoryRepository, SubCategoryRepository, BrandRepository,ProductRepository]
})
export class BrandModule {}
