/* eslint-disable prettier/prettier */
import { Module } from "@nestjs/common";
import { BrandModel, CategoryModel, ProductModel, SubCategoryModel } from "src/DB/Models";
import { CategoryService } from "./category.service";
import { BrandRepository, CategoryRepository, ProductRepository ,SubCategoryRepository} from "src/DB/Repository";
import { CategoryController } from "./category.controller";
import { FileUploadService } from "src/Common/Services";

@Module({
    imports: [CategoryModel,SubCategoryModel,BrandModel,ProductModel],
    controllers: [CategoryController],
    providers: [CategoryService,CategoryRepository,FileUploadService,SubCategoryRepository,BrandRepository,ProductRepository]
})
export class CategoryModule { }