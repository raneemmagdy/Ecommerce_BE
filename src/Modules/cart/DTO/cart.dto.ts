/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {  IsMongoId, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Types } from 'mongoose';


export class AddToCartDto {
    @IsMongoId()
    @IsNotEmpty()
    @ApiProperty({description:'Id of Product'})
    productId: Types.ObjectId;
  
    @IsNumber()
    @Min(1)
    @IsNotEmpty()
    quantity: number;
  
 
}

export class ProductAndCartDto{
    @IsMongoId()
    productId: Types.ObjectId;
    @IsMongoId()
    cartId: Types.ObjectId;
}
export class UpdateQuantityDto {
    @IsNumber()
    @Min(1)
    @ApiPropertyOptional({description:'Quantity of Product'})
    quantity: number;
}
