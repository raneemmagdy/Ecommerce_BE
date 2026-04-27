/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Post, Put, Query, UploadedFiles, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { ProductService } from './product.service';
import { Auth, User } from 'src/Common/Decorators';
import { UserRoles } from 'src/Common/Types';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { cloudMulterOptions } from 'src/Common/Utils/multer.cloud';
import { ImageAllowedExtensions } from 'src/Common/Constants/constants';
import { UserDocumentType } from 'src/DB/Models';
import { CategoryAndSubCategoryAndBrandAndProductDto, CreateProductDto, RateProductDto, SearchQueryDto, updateProductDto } from './DTO/product.dto';
import { CategoryAndSubCategoryAndBrandDto } from '../brand/DTO/brand.dto';
import { AuthenticationGuard } from 'src/Common/Guards';
import { ApiSecurity, ApiOperation, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';

@Controller('category/:categoryId/subCategory/:subCategoryId/brand/:brandId/product')
@ApiParam({ name: 'categoryId', required: true, description: 'The ID of the category' })
@ApiParam({ name: 'subCategoryId', required: true, description: 'The ID of the subcategory' })
@ApiParam({ name: 'brandId', required: true, description: 'The ID of the brand' })
export class ProductController {
  constructor(private readonly _productService: ProductService) { }
  //============================================================================createProduct
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe())
  @Post()
  @ApiOperation({ summary: "Create Product" })
  @UseInterceptors(FileFieldsInterceptor(
    [
      { name: 'productImage', maxCount: 1 },
      { name: 'productGallery', maxCount: 10 }
    ],
    cloudMulterOptions({ validation: ImageAllowedExtensions })
  ))

  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        productName: { type: 'string', example: 'iPhone 15' },
        description: { type: 'string', example: 'Latest Apple smartphone' },
        productImage: {
          type: 'string',
          format: 'binary',
        },
        productGallery: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        colors: { type: 'string', example: 'black,white,blue' },
        stock: { type: 'number', example: 100 },
        quantity: { type: 'number', example: 1 },
        originalPrice: { type: 'number', example: 999 },
        discountPercent: { type: 'number', example: 10 },
        productSize: { type: 'string', example: 'S,M,L' },
        productStatus: {
          type: 'string',
          enum: ['in_stock', 'out_of_stock', 'discontinued'],
          example: 'IN_STOCK',
        },
      },
      required: ['productName', 'description', 'stock', 'originalPrice', 'quantity', 'productImage'],
    },
  })
  createProduct(
    @User() user: UserDocumentType,
    @Param() param: CategoryAndSubCategoryAndBrandDto,
    @Body() body: CreateProductDto,
    @UploadedFiles() files: { productImage?: Express.Multer.File[], productGallery?: Express.Multer.File[] }) {
    return this._productService.createProduct(user, param.categoryId, param.subCategoryId, param.brandId, body, files)
  }
  //============================================================================updateProduct
  @Auth(UserRoles.admin)
  @UsePipes(new ValidationPipe())
  @ApiSecurity('admin-token')
  @Put(':productId')
  @ApiOperation({ summary: "Update Product By Id" })
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @UseInterceptors(FileFieldsInterceptor(
    [
      { name: 'productImage', maxCount: 1 },
      { name: 'productGallery', maxCount: 10 }
    ],
    cloudMulterOptions({ validation: ImageAllowedExtensions })
  ))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        productName: { type: 'string', example: 'iPhone 15' },
        description: { type: 'string', example: 'Latest Apple smartphone' },
        productImage: {
          type: 'string',
          format: 'binary',
        },
        productGallery: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        colors: { type: 'string', example: 'black,white,blue' },
        stock: { type: 'number', example: 100 },
        quantity: { type: 'number', example: 1 },
        originalPrice: { type: 'number', example: 999 },
        discountPercent: { type: 'number', example: 10 },
        productSize: { type: 'string', example: 'S,M,L' },
        productStatus: {
          type: 'string',
          enum: ['in_stock', 'out_of_stock', 'discontinued'],
          example: 'IN_STOCK',
        },
      }

    },
  })
  updateProduct(
    @User() user: UserDocumentType,
    @Param() param: CategoryAndSubCategoryAndBrandAndProductDto,
    @Body() body: updateProductDto,
    @UploadedFiles() files: { productImage?: Express.Multer.File[], productGallery?: Express.Multer.File[] }) {
    return this._productService.updateProduct(user, param.categoryId, param.subCategoryId, param.brandId, param.productId, body, files)
  }
  //============================================================================deleteProduct
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe())
  @Delete(':productId')
  @ApiOperation({ summary: "Delete Product By Id" })
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  deleteProduct(
    @User() user: UserDocumentType,
    @Param() param: CategoryAndSubCategoryAndBrandAndProductDto) {
    return this._productService.deleteProduct(user, param.categoryId, param.subCategoryId, param.brandId, param.productId)
  }

  //============================================================================ getAllProductsUsingCaching
  @Get('cache')
  @ApiOperation({ summary: "Get All Products" })
  @UsePipes(new ValidationPipe({}))
  async getAllProductsUsingCaching(@Param() param: CategoryAndSubCategoryAndBrandDto, @Query() query: SearchQueryDto) {
    return this._productService.getAllProductsUsingCaching(
      param.categoryId,
      param.subCategoryId,
      param.brandId,
      query
    );
  }
  //============================================================================ getProductById
  @Get(':productId')
  @ApiOperation({ summary: "Get Product By Id" })
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  async getProductById(@Param() param: CategoryAndSubCategoryAndBrandAndProductDto) {
    return this._productService.getProductById(
      param.categoryId,
      param.subCategoryId,
      param.brandId,
      param.productId
    );
  }
  
  //============================================================================ getAllProducts
  @Get()
  @ApiOperation({ summary: "Get All Products" })
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  async getAllProducts(@Param() param: CategoryAndSubCategoryAndBrandDto, @Query() query: SearchQueryDto) {
    return this._productService.getAllProducts(
      param.categoryId,
      param.subCategoryId,
      param.brandId,
      query
    );
  }

  //============================================================================ rateProduct
  @Post(':productId/rate')
  @UseGuards(AuthenticationGuard)
  @ApiOperation({ summary: "Make Rate For Product" })
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  async rateProduct(
    @Param() param: CategoryAndSubCategoryAndBrandAndProductDto,
    @Body() body: RateProductDto,
    @User() user: UserDocumentType,
  ) {
    return this._productService.rateProduct(user,param.categoryId,param.subCategoryId,param.brandId, param.productId, body);
  }


}
