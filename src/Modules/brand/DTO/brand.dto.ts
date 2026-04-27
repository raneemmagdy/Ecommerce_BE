/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";
import { Types } from "mongoose";
import { filterOptionsDto } from "src/Common/Utils/filterQuery.dto";

export class CategoryAndSubCategoryAndBrandDto{
    @IsMongoId()
    brandId:Types.ObjectId
    @IsMongoId()
    categoryId:Types.ObjectId
    @IsMongoId()
    subCategoryId:Types.ObjectId
}
export class CreateBrandDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @ApiProperty({description:'Name of Brand'})
    brandName: string;
}

export class UpdateBrandDto {
    @IsString()
    @IsOptional()
    @MinLength(2)
    @ApiPropertyOptional({description:'Name of Brand'})
    brandName?: string;
}

export class BrandSearchQueryDto extends filterOptionsDto {
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description:'Name of Brand'})
    brandName?: string;
  
  }