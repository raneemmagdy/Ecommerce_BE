/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {IsMongoId, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";
import { Types } from "mongoose";
import { filterOptionsDto } from "src/Common/Utils/filterQuery.dto";

export class CreateCategoryDto{
        @IsString()
        @MinLength(2)
        @IsNotEmpty()
        @ApiProperty({description:'Name of Category'})
        categoryName: string;

    
}

export class UpdateCategoryDto{
        @IsString()
        @MinLength(2)
        @IsOptional()
        @ApiPropertyOptional({description:'Name of Category'})
        categoryName: string;
}
export class CategoryIdDto{
        @IsMongoId()
        categoryId: Types.ObjectId;
}

export class CategorySearchQueryDto extends filterOptionsDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({description:'Name of Category'})
  categoryName?: string;

}
