/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ApiOperation, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { User } from 'src/Common/Decorators';
import { CreateReviewDto, ProductAndOrderDto, ReviewIdDto, UpdateReviewDto } from './DTO/review.dto';
import { UserDocumentType } from 'src/DB/Models';
import { AuthenticationGuard } from 'src/Common/Guards';
import { ProductIdDto } from '../product/DTO/product.dto';

@Controller('review')
export class ReviewController {
  constructor(private readonly _reviewService: ReviewService) {}
  //===================================================createReview
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @Post(':orderId/:productId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: 'Create a product review' })
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @ApiParam({ name: 'orderId', required: true, description: 'The ID of the order' })
  createReview(
    @User() user: UserDocumentType,
    @Body() body: CreateReviewDto,
    @Param() param:ProductAndOrderDto
  ) {
    return this._reviewService.createReview(user, body,param.orderId,param.productId);
  }
  //===================================================updateReview
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @Patch(':reviewId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: 'Update a product review' })
  @ApiParam({ name: 'reviewId', required: true, description: 'The ID of the review' })
  updateReview(
    @User() user: UserDocumentType,
    @Body() body: UpdateReviewDto,
    @Param() param:ReviewIdDto
  ) {
    return this._reviewService.updateReview(user,param.reviewId,body);
  }
  //===================================================deleteReview
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @Delete(':reviewId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: 'Delete a product review' })
  @ApiParam({ name: 'reviewId', required: true, description: 'The ID of the review' })
  deleteReview(
    @User() user: UserDocumentType,
    @Param() param:ReviewIdDto
  ) {
    return this._reviewService.deleteReview(user,param.reviewId);
  }


  //===================================================getReviewsForProduct
  @Get(':productId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({ summary: 'Get all reviews for a product' })
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  async getProductReviews(@Param() param: ProductIdDto) {
    return this._reviewService.getReviewsForProduct(param.productId);
  }


  
}
