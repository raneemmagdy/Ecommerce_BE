/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { BrandService } from './brand.service';
import { UserRoles } from 'src/Common/Types';
import { Auth, User } from 'src/Common/Decorators';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserDocumentType } from 'src/DB/Models';
import { CategoryAndSubCategoryDto } from '../subCategory/DTO/subCategory.dto';
import { BrandSearchQueryDto, CategoryAndSubCategoryAndBrandDto, CreateBrandDto, UpdateBrandDto } from './DTO/brand.dto';
import { cloudMulterOptions } from 'src/Common/Utils/multer.cloud';
import { ImageAllowedExtensions } from './../../Common/Constants/constants';
import { AuthenticationGuard } from 'src/Common/Guards';
import { ApiSecurity, ApiOperation, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';

@Controller('category/:categoryId/subCategory/:subCategoryId/brand')
@ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
@ApiParam({ name: 'subCategoryId', required: true, description: 'The ID of the subcategory' })
export class BrandController {
    constructor(private readonly _brandService: BrandService) { }
    //============================================================================createBrand
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @Post()
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({ summary: "Create Brand" })
    @UseInterceptors(FileInterceptor('brandImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                brandName: { type: 'string', example: 'Nike' },
                brandImage: {
                    type: 'string',
                    format: 'binary',
                },
            },
            required: ['brandName'],
        },
    })

    createBrand(
        @User() user: UserDocumentType,
        @Param() param: CategoryAndSubCategoryDto,
        @Body() body: CreateBrandDto,
        @UploadedFile() brandImage: Express.Multer.File
    ) {
        return this._brandService.createBrand(user, param.categoryId, param.subCategoryId, body, brandImage);
    }
    //============================================================================updateBrand
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @Patch(":brandId")
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({ summary: "Update Brand By Id" })
    @ApiParam({ name: 'brandId', required: true, description: 'The ID of the brand' })
    @UseInterceptors(FileInterceptor('brandImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                brandName: { type: 'string', example: 'Nike' },
                brandImage: {
                    type: 'string',
                    format: 'binary',
                },
            }
        },
    })
    updateBrand(
        @User() user: UserDocumentType,
        @Param() param: CategoryAndSubCategoryAndBrandDto,
        @Body() body: UpdateBrandDto,
        @UploadedFile() brandImage: Express.Multer.File
    ) {
        return this._brandService.updateBrand(user, param.categoryId, param.subCategoryId, param.brandId, body, brandImage);
    }
    //============================================================================deleteBrand
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @Delete(":brandId")
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({ summary: "Delete Brand By Id" })
    @ApiParam({ name: 'brandId', required: true, description: 'The ID of the brand' })
    deleteBrand(
        @User() user: UserDocumentType,
        @Param() param: CategoryAndSubCategoryAndBrandDto,
    ) {
        return this._brandService.deleteBrand(user, param.categoryId, param.subCategoryId, param.brandId);
    }

    //============================================================================getBrandById
    @Get(':brandId')
    @UseGuards(AuthenticationGuard)
    @ApiSecurity('user-token')
    @ApiSecurity('admin-token')
    @UsePipes(new ValidationPipe())
    @ApiOperation({ summary: "Get Brand By Id" })
    @ApiParam({ name: 'brandId', required: true, description: 'The ID of the brand' })
    async getBrandById(
        @Param() param: CategoryAndSubCategoryAndBrandDto
    ) {
        return this._brandService.getBrandById(
            param.categoryId,
            param.subCategoryId,
            param.brandId
        );
    }
    //============================================================================ getAllBrands
    @Get()
    @UseGuards(AuthenticationGuard)
    @ApiSecurity('user-token')
    @ApiSecurity('admin-token')
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({ summary: "Get All Brands" })
    async getAllBrands(@Param() param: CategoryAndSubCategoryDto, @Query() query: BrandSearchQueryDto) {
        return this._brandService.getAllBrands(
            param.categoryId,
            param.subCategoryId,
            query
        );
    }


}
