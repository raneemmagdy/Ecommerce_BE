/* eslint-disable prettier/prettier */
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsPositive, IsString } from "class-validator";

export class filterOptionsDto{
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        description: 'Fields to include in the result (comma-separated)',
        example: 'productName,price,category',
    })
    select?:string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        description: 'Sort order (comma-separated fields, use "-" for descending)',
        example: 'price,-createdAt',
    })
    sort?:string;

    @IsNumber()
    @IsPositive()
    @IsOptional()
    @Type(()=>Number)
    @ApiPropertyOptional({
        description: 'Page number for pagination',
        example: 1,
    })
    page?:number;
}