/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  MinLength,
} from 'class-validator';
import { Types } from 'mongoose';
import { ProductSize, ProductStatus } from 'src/Common/Types/product.types';
import { filterOptionsDto } from 'src/Common/Utils/filterQuery.dto';

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  @IsNotEmpty()
  @ApiProperty({description:'Name of Product'})
  productName: string;

  @IsString()
  @MinLength(2)
  @IsNotEmpty()
  @ApiProperty({description:'description of Product'})
  description: string;

  @IsOptional()
  @ApiPropertyOptional({description:'Gallery of Product'})
  productGallery?: object[];

  @ApiProperty({description:'Image of Product'})
  productImage: object;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  @IsArray()
  @ApiPropertyOptional({description:'Color of Product'})
  colors?: string[];

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiProperty({description:'Stock of Product'})
  stock: number;

  @Type(() => Number)
  @IsNumber()
  @ApiProperty({description:'Quantity of Product'})
  quantity: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiProperty({description:'Original Price of Product'})
  originalPrice: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  @ApiPropertyOptional({description:'Discount Percent of Product'})
  discountPercent: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  @IsArray()
  @IsEnum(ProductSize, { each: true })
  @ApiPropertyOptional({description:'Size of Product'})
  productSize?: ProductSize[];



  @IsOptional()
  @IsEnum(ProductStatus)
  @ApiPropertyOptional({description:'Status of Product'})
  productStatus?: ProductStatus;
}
export class updateProductDto {
  @IsString()
  @MinLength(2)
  @IsOptional()
  @ApiPropertyOptional({description:'Name of Product'})
  productName: string;

  @IsString()
  @MinLength(2)
  @IsOptional()
  @ApiPropertyOptional({description:'description of Product'})
  description: string;

  @IsOptional()
  @ApiPropertyOptional({description:'Gallery of Product'})
  productGallery?: object[];
 
  @IsOptional()
  @ApiPropertyOptional({description:'Image of Product'})
  productImage: object;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  @IsArray()
  @ApiPropertyOptional({description:'Color of Product'})
  colors?: string[];

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiPropertyOptional({description:'Stock of Product'})
  stock: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional({description:'Quantity of Product'})
  quantity: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @IsOptional()
  @ApiPropertyOptional({description:'Original Price of Product'})
  originalPrice: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  @ApiPropertyOptional({description:'Discount Percent of Product'})
  discountPercent: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  @IsArray()
  @IsEnum(ProductSize, { each: true })
  @ApiPropertyOptional({description:'Size of Product'})
  productSize?: ProductSize[];


  @IsOptional()
  @IsEnum(ProductStatus)
  @ApiPropertyOptional({description:'Status of Product'})
  productStatus?: ProductStatus;
}

export class CategoryAndSubCategoryAndBrandAndProductDto {
    @IsMongoId()
    categoryId: Types.ObjectId;

    @IsMongoId()
    subCategoryId: Types.ObjectId;

    @IsMongoId()
    brandId: Types.ObjectId;
    @IsMongoId()
    productId: Types.ObjectId;
}

export class SearchQueryDto extends filterOptionsDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Name of the product to search for',
    example: 'iPhone 15',
  })
  productName?: string;

}

export class ProductIdDto {
  @IsMongoId()
  @ApiProperty({description:'the ID of Product'})
  productId: Types.ObjectId;
}
export class RateProductDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({description:'Rate of Product'})
  @Min(1,{message:'rate must be between 1 and 5'})
  @Max(5,{message:'rate must be between 1 and 5'})
  rate: number;
}