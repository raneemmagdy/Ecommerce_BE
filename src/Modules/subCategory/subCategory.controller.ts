/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { SubCategoryService } from './subCategory.service';
import { Auth, User } from 'src/Common/Decorators';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserDocumentType } from 'src/DB/Models';
import { CategoryAndSubCategoryDto, CreateSubCategoryDto, SubCategorySearchQueryDto, UpdateSubCategoryDto } from './DTO/subCategory.dto';
import { UserRoles } from 'src/Common/Types';
import { CategoryIdDto } from '../category/DTO/category.dto';
import { cloudMulterOptions } from 'src/Common/Utils/multer.cloud';
import { ImageAllowedExtensions } from 'src/Common/Constants/constants';
import { AuthenticationGuard } from 'src/Common/Guards';
import { ApiSecurity, ApiOperation, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';

@Controller('category/:categoryId/subCategory')
@ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
export class SubCategoryController {
  constructor(private readonly _subCategoryService: SubCategoryService) { }
  //============================================================================createSubCategory
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @Post()
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: "Create SubCategory" })
  @UseInterceptors(FileInterceptor('subCategoryImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        subCategoryName: { type: 'string', example: 'Gaming Laptops' },
        subCategoryImage: { type: 'string', format: 'binary' },
      },
      required: ['subCategoryName'],
    },
  })

  createSubCategory(@User() user: UserDocumentType, @Param() param: CategoryIdDto, @Body() body: CreateSubCategoryDto, @UploadedFile() subCategoryImage: Express.Multer.File) {
    return this._subCategoryService.createSubCategory(user, param.categoryId, body, subCategoryImage)
  }
  //============================================================================updateSubCategory
  @Patch(':subCategoryId')
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiParam({ name: 'subCategoryId', required: true, description: 'The ID of the subcategory' })
  @ApiOperation({ summary: "Update SubCategory By Id" })
  @UseInterceptors(FileInterceptor('subCategoryImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        subCategoryName: { type: 'string', example: 'Gaming Laptops' },
        subCategoryImage: { type: 'string', format: 'binary' },
      },
    },
  })
  updateSubCategory(
    @User() user: UserDocumentType,
    @Param() params: CategoryAndSubCategoryDto,
    @Body() body: UpdateSubCategoryDto,
    @UploadedFile() subCategoryImage: Express.Multer.File
  ) {
    return this._subCategoryService.updateSubCategory(
      user,
      params.categoryId,
      params.subCategoryId,
      body,
      subCategoryImage
    );
  }
  //============================================================================deleteSubCategory
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @Delete(':subCategoryId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: "Delete SubCategory By Id" })
  @ApiParam({ name: 'subCategoryId', required: true, description: 'The ID of the subcategory' })
  deleteSubCategory(
    @User() user: UserDocumentType,
    @Param() params: CategoryAndSubCategoryDto
  ) {
    return this._subCategoryService.deleteSubCategory(
      user,
      params.categoryId,
      params.subCategoryId
    );
  }

  //============================================================================getSubCategoryById
  @Get(':subCategoryId')
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: "Get SubCategory By Id" })
  @ApiParam({ name: 'subCategoryId', required: true, description: 'The ID of the subcategory' })
  async getSubCategoryById(@Param() param: CategoryAndSubCategoryDto) {
    return this._subCategoryService.getSubCategoryById(param.categoryId, param.subCategoryId)
  }

  //============================================================================ getAllSubCategories
  @Get()
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: "Get All SubCategories" })
  async getAllSubCategories(@Param() param: CategoryIdDto, @Query() query: SubCategorySearchQueryDto) {
    return this._subCategoryService.getAllSubCategories(param.categoryId, query);
  }
}
