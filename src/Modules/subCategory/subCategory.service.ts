/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prefer-const */

import {  ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { BrandRepository, CategoryRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import { CreateSubCategoryDto, SubCategorySearchQueryDto, UpdateSubCategoryDto } from './DTO/subCategory.dto';
import { SubCategoryDocumentType, UserDocumentType } from 'src/DB/Models';
import { FilterQuery, Types } from 'mongoose';
import { FileUploadService } from 'src/Common/Services';

@Injectable()
export class SubCategoryService {
    constructor(private readonly _subCategoryRepository:SubCategoryRepository,
        private readonly _categoryRepository:CategoryRepository,
        private readonly _fileUploadService:FileUploadService,
        private readonly _brandRepository: BrandRepository,          
        private readonly _productRepository: ProductRepository
    ){}
   
    //============================================================================createSubCategory
    async createSubCategory(user: UserDocumentType,categoryId:Types.ObjectId, body: CreateSubCategoryDto, subCategoryImage: Express.Multer.File) {
        try {
            const { subCategoryName } = body;
    
            const categoryExists = await this._categoryRepository.findOne({ _id: categoryId });
            if (!categoryExists) {
                throw new NotFoundException("Category not found");
            }
    
            const existingSubCategory = await this._subCategoryRepository.findOne({ subCategoryName});
            if (existingSubCategory) {
                throw new ConflictException("SubCategory name already exists in this category");
            }
            let dummyData:object={
                subCategoryName,
                category:categoryId,
                addedBy: user._id,
                
            }
            if (subCategoryImage) {
                const folderId = String(Math.floor(Math.random() * (999999 * 100000) + 1000000))
                const { secure_url, public_id } = await this._fileUploadService.uploadFile(subCategoryImage, {
                    folder: `${process.env.APP_FOLDER}/category/${categoryExists.folderId}/subCategory/${folderId}`
                });
                dummyData['subCategoryImage']={ secure_url, public_id }
                dummyData['folderId']=folderId
            }
    
            const newSubCategory = await this._subCategoryRepository.create(dummyData);
            return { message: "SubCategory created successfully", subCategory: newSubCategory };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================================updateSubCategory
    async updateSubCategory( user: UserDocumentType,categoryId: Types.ObjectId,subCategoryId: Types.ObjectId,body: UpdateSubCategoryDto,subCategoryImage: Express.Multer.File) {
        try {
          const { subCategoryName } = body;
          const category = await this._categoryRepository.findOne({ _id: categoryId });
          if (!category) {
            throw new NotFoundException("Category not found.");
          }
          const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
          if (!subCategory) {
            throw new NotFoundException("SubCategory not found.");
          }
          
      
          if (String(subCategory.addedBy) !== String(user._id)) {
            throw new ForbiddenException("You are not allowed to update this subcategory.");
          }
      
          if (subCategoryName) {
            const existingSubCategory = await this._subCategoryRepository.findOne({
              subCategoryName: subCategoryName.toLowerCase(),
              _id: { $ne: subCategoryId }
            });
      
            if (existingSubCategory) {
              throw new ConflictException("SubCategory name already exists in this category.");
            }
      
            subCategory.subCategoryName = subCategoryName;
          }
      
          if (subCategoryImage) {
            if (subCategory.subCategoryImage['public_id']) {
              await this._fileUploadService.destroyFolder(
                `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}`
              );
            }
      
            const { secure_url, public_id } = await this._fileUploadService.uploadFile(subCategoryImage, {
              folder: `${process.env.APP_FOLDER}/category/${category?.folderId}/subCategory/${subCategory.folderId}`
            });
      
            subCategory.subCategoryImage = { secure_url, public_id };
          }
      
          await subCategory.save();
      
          return {
            message: "SubCategory updated successfully.",
            subCategory
          };
        } catch (error) {
          throw new InternalServerErrorException(error);
        }
    }

    //============================================================================deleteSubCategory
    async deleteSubCategory(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId) {
      try {
          const category = await this._categoryRepository.findOne({ _id: categoryId });
          if (!category) {
              throw new NotFoundException("Category not found.");
          }
  
          const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
          if (!subCategory) {
              throw new NotFoundException("SubCategory not found");
          }
  
          if (String(subCategory.addedBy) !== String(user._id)) {
              throw new ForbiddenException("You are not allowed to delete this subcategory");
          }
  
          await this._productRepository.deleteMany({ subCategory: subCategoryId });
  
          await this._brandRepository.deleteMany({ subCategory: subCategoryId });
  
          if (subCategory.subCategoryImage['public_id']) {
              await this._fileUploadService.destroyFolder(
                  `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}`
              );
          }
  
          await this._subCategoryRepository.findOneAndDelete({ _id: subCategoryId });
  
          return { message: "SubCategory and related brands and products deleted successfully", subCategory };
      } catch (error) {
          throw new InternalServerErrorException(error);
      }
  }
   

    //============================================================================getSubCategoryById
    async getSubCategoryById(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId) {
      try {
        const subCategory = await this._subCategoryRepository.findOne({
          _id: subCategoryId,
          category: categoryId,
        })
    
        if (!subCategory) {
          throw new NotFoundException('SubCategory not found');
        }
    
        return { message: 'SubCategory retrieved successfully', subCategory };
      } catch (error) {
        throw new InternalServerErrorException(error);
      }
    }
    
    
    //============================================================================getAllSubCategories
     async getAllSubCategories(categoryId: Types.ObjectId, query: SubCategorySearchQueryDto) {
       try {
   
         const category = await this._categoryRepository.findOne({ _id: categoryId });
         if (!category) throw new NotFoundException('Category not found.');

         const { subCategoryName, select, sort, page } = query
         let objectFilter: FilterQuery<SubCategoryDocumentType> = { category: categoryId }
         if (subCategoryName) {
           objectFilter = {
             $or: [
               { subCategoryName: { $regex: subCategoryName, $options: 'i' } },
               { SubCategorySlug: { $regex: subCategoryName, $options: 'i' } },
             ]
           }
         }
   
         const subCategories = await this._subCategoryRepository.find({
           filter: objectFilter,
           populate: [{ path: 'category' }],
           sort,
           select,
           page
         });
   
         return {
           message: 'subCategories retrieved successfully.',
           subCategories
         };
       } catch (error) {
         throw new InternalServerErrorException(error);
       }
     }
}
