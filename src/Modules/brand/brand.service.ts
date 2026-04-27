/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prefer-const */

import { ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { FilterQuery, Types } from 'mongoose';
import { BrandDocumentType, UserDocumentType } from 'src/DB/Models';
import { BrandRepository, CategoryRepository, ProductRepository, SubCategoryRepository } from 'src/DB/Repository';
import { BrandSearchQueryDto, CreateBrandDto, UpdateBrandDto } from './DTO/brand.dto';
import { FileUploadService } from 'src/Common/Services';
import slugify from 'slugify';

@Injectable()
export class BrandService {
    constructor(
        private readonly _brandRepository: BrandRepository,
        private readonly _categoryRepository: CategoryRepository,
        private readonly _subCategoryRepository: SubCategoryRepository,
        private readonly _fileUploadService: FileUploadService,
        private readonly _productRepository: ProductRepository
    ) { }
    //============================================================================createBrand
    async createBrand(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, body: CreateBrandDto, brandImage: Express.Multer.File) {
        try {
            const { brandName } = body;

            const categoryExists = await this._categoryRepository.findOne({ _id: categoryId });
            if (!categoryExists) {
                throw new NotFoundException('Category not found');
            }

            const subCategoryExists = await this._subCategoryRepository.findOne({ _id: subCategoryId });
            if (!subCategoryExists) {
                throw new NotFoundException('SubCategory not found');
            }
            const existingBrand = await this._brandRepository.findOne({ brandName });
            if (existingBrand) {
                throw new ConflictException('Brand name already exists');
            }

            if (String(subCategoryExists.category) !== String(categoryId)) {
                throw new ConflictException('SubCategory does not belong to the given Category');
            }
            let dummyData: object = {
                brandName,
                category: categoryId,
                subCategory: subCategoryId,
                addedBy: user._id,
            };

            if (brandImage) {
                const folderId = String(Math.floor(Math.random() * (999999 * 100000) + 1000000));
                const { secure_url, public_id } = await this._fileUploadService.uploadFile(brandImage, {
                    folder: `${process.env.APP_FOLDER}/category/${categoryExists.folderId}/subCategory/${subCategoryExists.folderId}/brand/${folderId}`,
                });

                dummyData['brandImage'] = { secure_url, public_id };
                dummyData['folderId'] = folderId;
            }

            const newBrand = await this._brandRepository.create(dummyData);

            return { message: 'Brand created successfully', brand: newBrand };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================================updateBrand
    async updateBrand(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId, body: UpdateBrandDto, brandImage: Express.Multer.File) {
        try {
            const { brandName } = body;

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
            if (
                String(brand.category) !== String(categoryId) ||
                String(brand.subCategory) !== String(subCategoryId)
            ) {
                throw new ConflictException('Brand does not belong to the specified Category and SubCategory.');
            }
            if (String(brand.addedBy) !== String(user._id)) {
                throw new ForbiddenException('You are not allowed to update this brand.');
            }

            if (brandName) {
                const existingBrand = await this._brandRepository.findOne({
                    brandName: brandName.toLowerCase(),
                    _id: { $ne: brandId }
                });

                if (existingBrand) {
                    throw new ConflictException('Brand name already exists.');
                }

                brand.brandName = brandName;
                brand.BrandSlug = slugify(brandName, { replacement: '-', lower: true, trim: true });
            }

            if (brandImage) {
                if (brand.brandImage['public_id']) {
                    await this._fileUploadService.destroyFolder(
                        `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}`
                    );
                }

                const { secure_url, public_id } = await this._fileUploadService.uploadFile(brandImage, {
                    folder: `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}`
                });

                brand.brandImage = { secure_url, public_id };
            }

            await brand.save();

            return {
                message: 'Brand updated successfully.',
                brand
            };

        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }

    //============================================================================deleteBrand
    async deleteBrand(user: UserDocumentType, categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId) {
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

            if (
                String(brand.category) !== String(categoryId) ||
                String(brand.subCategory) !== String(subCategoryId)
            ) {
                throw new ConflictException('Brand does not belong to the specified Category and SubCategory.');
            }

            if (String(brand.addedBy) !== String(user._id)) {
                throw new ForbiddenException('You are not allowed to delete this brand.');
            }

            await this._productRepository.deleteMany({ brand: brandId });

            if (brand.brandImage?.['public_id']) {
                await this._fileUploadService.destroyFolder(
                    `${process.env.APP_FOLDER}/category/${category.folderId}/subCategory/${subCategory.folderId}/brand/${brand.folderId}`
                );
            }

            await this._brandRepository.findOneAndDelete({ _id: brandId });

            return {
                message: 'Brand and associated products deleted successfully.',
                brand
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }


    //============================================================================getBrandById
    async getBrandById(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, brandId: Types.ObjectId) {
        try {
            const brand = await this._brandRepository
                .findOne({
                    _id: brandId,
                    category: categoryId,
                    subCategory: subCategoryId
                })


            if (!brand) {
                throw new NotFoundException('Brand not found');
            }

            return { message: 'Brand retrieved successfully', brand };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }


    //============================================================================getAllBrands
    async getAllBrands(categoryId: Types.ObjectId, subCategoryId: Types.ObjectId, query: BrandSearchQueryDto) {
        try {

            const category = await this._categoryRepository.findOne({ _id: categoryId });
            if (!category) throw new NotFoundException('Category not found.');

            const subCategory = await this._subCategoryRepository.findOne({ _id: subCategoryId });
            if (!subCategory) throw new NotFoundException('SubCategory not found.');
            if (String(subCategory.category) !== String(categoryId)) {
                throw new ConflictException('SubCategory does not belong to the specified Category.');
            }

          
            const { brandName, select, sort, page } = query
            let objectFilter: FilterQuery<BrandDocumentType> = { subCategory: subCategoryId }
            if (brandName) {
                objectFilter = {
                    $or: [
                        { brandName: { $regex: brandName, $options: 'i' } },
                        { BrandSlug: { $regex: brandName, $options: 'i' } },
                    ]
                }
            }

            const brands = await this._brandRepository.find({
                filter: objectFilter,
                populate: [{ path: 'category' }, { path: 'subCategory' }],
                sort,
                select,
                page
            });

            return {
                message: 'brands retrieved successfully.',
                brands
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }


}
