/* eslint-disable prettier/prettier */
// src/reviews/DTO/review.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { Types } from 'mongoose';

export class CreateReviewDto {

    @ApiProperty({
        description: 'Rating from 1 to 5',
        example: 4,
        minimum: 1,
        maximum: 5,
    })
    @Min(1)
    @Max(5)
    rate: number;

    @ApiProperty({
        description: 'Optional review comment',
        example: 'The product quality was excellent!',
    })
    @IsNotEmpty()
    @IsString()
    comment: string;
}


export class UpdateReviewDto {

    @ApiPropertyOptional({
        description: 'Rating from 1 to 5',
        example: 4,
        minimum: 1,
        maximum: 5,
    })
    @Min(1)
    @Max(5)
    @IsOptional()
    rate?: number;

    @ApiPropertyOptional({
        description: 'Optional review comment',
        example: 'The product quality was excellent!',
    })
    @IsOptional()
    @IsString()
    comment?: string;
}


export class ProductAndOrderDto {
    @ApiProperty({
        description: 'Product ID being reviewed',
        example: '6630c2e4c2e4fc35c8f43dd5',
    })
    @IsMongoId()
    @IsNotEmpty()
    productId: Types.ObjectId;

    @ApiProperty({
        description: 'Order ID related to the product',
        example: '6630c2e4c2e4fc35c8f43cc1',
    })
    @IsMongoId()
    @IsNotEmpty()
    orderId: Types.ObjectId;


}


export class ReviewIdDto {
  @IsMongoId()
  @ApiProperty({description:'the ID of Review'})
  reviewId: Types.ObjectId;
}