/* eslint-disable prettier/prettier */
/* eslint-disable prefer-const */

import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { CategoryDocumentType, UserDocumentType } from "src/DB/Models";
import { CategorySearchQueryDto, CreateCategoryDto } from "./DTO/category.dto";
import { BrandRepository, CategoryRepository, ProductRepository, SubCategoryRepository } from './../../DB/Repository';
import { FileUploadService } from "src/Common/Services/fileUpload.service";
import { FilterQuery, Types } from "mongoose";
import slugify from "slugify";

@Injectable()
export class CategoryService {
    constructor(
        private readonly _categoryRepository: CategoryRepository,
        private readonly _fileUploadService: FileUploadService,
        private readonly _brandRepository: BrandRepository,
        private readonly _subCategoryRepository: SubCategoryRepository,
        private readonly _productRepository: ProductRepository

    ) { }
    //============================================================================createCategory
    async createCategory(user: UserDocumentType, body: CreateCategoryDto, categoryImage: Express.Multer.File) {
        try {
            const { categoryName } = body
            if (await this._categoryRepository.findOne({ categoryName: categoryName.toLowerCase() })) {
                throw new ConflictException("Category Name already exist")
            }
            const folderId = String(Math.floor(Math.random() * (999999 * 100000) + 1000000))
            let dummyData: object = {
                categoryName,
                addedBy: user._id,
            }
            if (categoryImage) {
                const { secure_url, public_id } = await this._fileUploadService.uploadFile(categoryImage, {
                    folder: `${process.env.APP_FOLDER}/category/${folderId}`
                })
                dummyData['categoryImage'] = { secure_url, public_id }
            }

            const category = await this._categoryRepository.create({
                ...dummyData,
                folderId
            })
            return { category }
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }
    //============================================================================updateCategory
    async updateCategory(categoryId: Types.ObjectId, user: UserDocumentType, body: CreateCategoryDto, categoryImage: Express.Multer.File) {
        try {
            const { categoryName } = body
            const category = await this._categoryRepository.findOne({ _id: categoryId, addedBy: user._id })
            if (!category) {
                throw new NotFoundException("Category not found, or you do not have permission to access it.");
            }

            if (categoryName) {
                if (await this._categoryRepository.findOne({ categoryName: categoryName.toLowerCase() })) {
                    throw new ConflictException("Category Name already exist")
                }
                category.categoryName = categoryName
            }

            if (categoryImage) {
                await this._fileUploadService.destroyFile(category.categoryImage['public_id'])
                const { secure_url, public_id } = await this._fileUploadService.uploadFile(categoryImage, {
                    folder: `${process.env.APP_FOLDER}/category/${category.folderId}`
                })
                category.categoryImage = { secure_url, public_id }
            }
            category.categorySlug=slugify(categoryName,{replacement:'-',lower:true,trim:true})
            await category.save()
            return { message: 'Category Updated Successfully', category }
        } catch (error) {
            throw new InternalServerErrorException(error)

        }
    }
    //============================================================================deleteCategory
    async deleteCategory(categoryId: Types.ObjectId, user: UserDocumentType) {
        try {
            const category = await this._categoryRepository.findOneAndDelete({ _id: categoryId, addedBy: user._id });
            if (!category) {
                throw new NotFoundException("Category not found, or you do not have permission to access it.");
            }
    
            await this._subCategoryRepository.deleteMany({ category: categoryId });
    
            await this._brandRepository.deleteMany({ category: categoryId });
    
            await this._productRepository.deleteMany({ category: categoryId });
    
            if (category.categoryImage) {
                await this._fileUploadService.destroyFolder(`${process.env.APP_FOLDER}/category/${category.folderId}`);
            }
    
            return { message: 'Category and related data deleted successfully', category };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    
    //============================================================================getCategoryById
    async getCategoryById(categoryId: Types.ObjectId) {
        try {
            const category = await this._categoryRepository.findOne({ _id: categoryId})
            if (!category) {
                throw new NotFoundException("Category not found");
            }
            return { message: 'Category retrieved successfully.', category }
        } catch (error) {
            throw new InternalServerErrorException(error)

        }
    }

     //============================================================================getAllCategories
      async getAllCategories(query: CategorySearchQueryDto) {
        try {
          const { categoryName, select, sort, page } = query
          let objectFilter: FilterQuery<CategoryDocumentType> = {}
          if (categoryName) {
            objectFilter = {
              $or: [
                { categoryName: { $regex: categoryName, $options: 'i' } },
                { categorySlug: { $regex: categoryName, $options: 'i' } },
              ]
            }
          }
    
          const categories = await this._categoryRepository.find({
            filter: objectFilter,
            sort,
            select,
            page
          });
    
          return {
            message: 'categories retrieved successfully.',
            categories
          };
        } catch (error) {
          throw new InternalServerErrorException(error);
        }
      }
    
}