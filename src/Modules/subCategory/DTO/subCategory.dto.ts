/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";
import { Types } from "mongoose";
import { filterOptionsDto } from "src/Common/Utils/filterQuery.dto";

export class CreateSubCategoryDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @ApiProperty({description:'Name of SubCategory'})
    subCategoryName: string;
}

export class UpdateSubCategoryDto {
    @IsString()
    @IsOptional()
    @MinLength(2)
    @ApiPropertyOptional({description:'Name of SubCategory'})
    subCategoryName?: string;
}

export class SubCategoryIdDto{
    @IsMongoId()
    subCategoryId:Types.ObjectId
}

export class CategoryAndSubCategoryDto {
    @IsMongoId()
    categoryId: Types.ObjectId;
  
    @IsMongoId()
    subCategoryId: Types.ObjectId;
}

export class SubCategorySearchQueryDto extends filterOptionsDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({description:'Name of SubCategory'})
  subCategoryName?: string;

}