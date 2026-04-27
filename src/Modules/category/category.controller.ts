/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { CategoryService } from "./category.service";
import { Auth, User } from "src/Common/Decorators";
import { UserRoles } from "src/Common/Types";
import { FileInterceptor } from "@nestjs/platform-express";
import { UserDocumentType } from "src/DB/Models";
import { CategoryIdDto, CategorySearchQueryDto, CreateCategoryDto, UpdateCategoryDto } from "./DTO/category.dto";
import { cloudMulterOptions } from "src/Common/Utils/multer.cloud";
import { ImageAllowedExtensions } from "src/Common/Constants/constants";
import { AuthenticationGuard } from "src/Common/Guards";
import { ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiSecurity } from "@nestjs/swagger";
@Controller('category')
export class CategoryController {
    constructor(private readonly _categoryService: CategoryService) { }
    //============================================================================createCategory
    @Post()
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({ summary: "Create Category" })
    @UseInterceptors(FileInterceptor('categoryImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                categoryName: { type: 'string', example: 'Electronics' },
                categoryImage: {
                    type: 'string',
                    format: 'binary',
                },
            },
            required: ['categoryName'],
        },
    })
    async createCategory(@User() user: UserDocumentType, @Body() body: CreateCategoryDto, @UploadedFile() categoryImage: Express.Multer.File) {
        return this._categoryService.createCategory(user, body, categoryImage)
    }
    //============================================================================updateCategory
    @Patch(':categoryId')
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @UsePipes(new ValidationPipe({}))
    @ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
    @ApiOperation({ summary: "Update Category By Id" })
    @UseInterceptors(FileInterceptor('categoryImage', cloudMulterOptions({ validation: ImageAllowedExtensions })))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                categoryName: { type: 'string', example: 'Electronics' },
                categoryImage: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    async updateCategory(@Param() categoryId: CategoryIdDto, @User() user: UserDocumentType, @Body() body: UpdateCategoryDto, @UploadedFile() categoryImage: Express.Multer.File) {
        return this._categoryService.updateCategory(categoryId.categoryId, user, body, categoryImage)
    }
    //============================================================================deleteCategory
    @Delete(':categoryId')
    @Auth(UserRoles.admin)
    @ApiSecurity('admin-token')
    @UsePipes(new ValidationPipe({}))
    @ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
    @ApiOperation({ summary: "Delete Category By Id" })
    async deleteCategory(@Param() categoryId: CategoryIdDto, @User() user: UserDocumentType) {
        return this._categoryService.deleteCategory(categoryId.categoryId, user)
    }
    //============================================================================getCategoryById
    @Get(':categoryId')
    @UseGuards(AuthenticationGuard)
    @ApiSecurity('user-token')
    @ApiSecurity('admin-token')
    @ApiOperation({ summary: "Get Category By Id" })
    @ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
    @UsePipes(new ValidationPipe({}))
    async getCategoryById(@Param() categoryId: CategoryIdDto) {
        return this._categoryService.getCategoryById(categoryId.categoryId)
    }

    //============================================================================ getAllCategories
    @Get()
    @UseGuards(AuthenticationGuard)
    @ApiSecurity('user-token')
    @ApiSecurity('admin-token')
    @ApiOperation({ summary: "Get All Categories" })
    @UsePipes(new ValidationPipe({}))
    async getAllCategories(@Query() query: CategorySearchQueryDto) {
        return this._categoryService.getAllCategories(query);
    }
}