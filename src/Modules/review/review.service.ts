/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { UserDocumentType } from 'src/DB/Models';
import { OrderRepository, ProductRepository, ReviewRepository } from 'src/DB/Repository';
import { CreateReviewDto, UpdateReviewDto } from './DTO/review.dto';
import { Types } from 'mongoose';
import { ProductService } from '../product/product.service';

@Injectable()
export class ReviewService {
    constructor(
        private readonly _orderRepository: OrderRepository,
        private readonly _reviewRepository: ReviewRepository,
        private readonly _productRepository: ProductRepository,
        private readonly _productService: ProductService,

    ) { }

    //===================================================createReview
    async createReview(
        user: UserDocumentType,
        body: CreateReviewDto,
        orderId: Types.ObjectId,
        productId: Types.ObjectId
    ) {
        try {
            const { rate, comment } = body;

            const order = await this._orderRepository.findOne({
                _id: orderId,
                userId: user._id,
            });

            if (!order) {
                throw new NotFoundException('Order not found or does not belong to user');
            }

            const product = await this._productRepository.findById(productId);
            if (!product) {
                throw new NotFoundException('Product not found');
            }

            const hasPurchased = await this._productService.hasUserPurchasedProduct(user._id, productId);
            if (!hasPurchased) {
                throw new BadRequestException(
                    'Only users who purchased this product in a delivered or paid order can review it'
                );
            }

            const alreadyReviewed = await this._reviewRepository.findOne({
                user: user._id,
                orderId,
                productId,
            });

            if (alreadyReviewed) {
                throw new BadRequestException('You have already reviewed this product for this order');
            }
            product.productRate.push(rate);
            product.ratedBy.push(user._id);

            const totalRates = product.productRate.length;
            const sumRates = product.productRate.reduce((acc, curr) => acc + curr, 0);
            product.productRateAvg = totalRates > 0 ? sumRates / totalRates : 0;

            const updatedProduct = await this._productRepository.findOneAndUpdate(
                { _id: product._id },
                {
                    productRate: product.productRate,
                    ratedBy: product.ratedBy,
                    productRateAvg: product.productRateAvg,
                },
            );

            if (!updatedProduct) {
                throw new BadRequestException('Failed to update product rating');
            }


            const review = await this._reviewRepository.create({
                user: user._id,
                orderId,
                productId,
                rate,
                comment,
            });

            return {
                message: 'Review submitted successfully',
                review,
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
    //===================================================getReviewsForProduct
    async getReviewsForProduct(productId: Types.ObjectId) {
        const product = await this._productRepository.findById(productId);
        if (!product) {
            throw new NotFoundException('Product not found');
        }

        const reviews = await this._reviewRepository.find({
            filter: { productId },
            populate: [
                {
                    path: 'user',
                    select: 'name email',
                },
            ],
        });

        return {
            message: 'Product reviews fetched successfully',
            reviews,
        };
    }

    //===================================================updateReview
    async updateReview(
        user: UserDocumentType,
        reviewId: Types.ObjectId,
        body: UpdateReviewDto,
    ) {
        try {
            const review = await this._reviewRepository.findById(reviewId);
            if (!review) {
                throw new NotFoundException('Review not found');
            }
    
            if (review.user.toString() !== user._id.toString()) {
                throw new BadRequestException('You are not allowed to update this review');
            }
    
            review.rate = body.rate !== undefined ? body.rate : review.rate;
            review.comment = body.comment !== undefined ? body.comment : review.comment;
            await review.save();
    
            const product = await this._productRepository.findById(review.productId);
            if (!product) {
                throw new NotFoundException('Product not found');
            }
    
            const reviewIndex = product.ratedBy.indexOf(user._id);
            if (reviewIndex !== -1 && body.rate !== undefined) {
                product.productRate[reviewIndex] = body.rate;
            }
    
            const totalRates = product.productRate.length;
            const sumRates = product.productRate.reduce((acc, curr) => acc + curr, 0);
            product.productRateAvg = totalRates > 0 ? sumRates / totalRates : 0;
    
            const updatedProduct = await product.save();
            if (!updatedProduct) {
                throw new BadRequestException('Failed to update product rating');
            }
    
            return {
                message: 'Review updated successfully',
                review,
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
    
    
    //===================================================deleteReview
    async deleteReview(
        user: UserDocumentType,
        reviewId: Types.ObjectId,
    ) {
        try {
            const review = await this._reviewRepository.findById(reviewId);
            if (!review) {
                throw new NotFoundException('Review not found');
            }
    
            if (review.user.toString() !== user._id.toString()) {
                throw new BadRequestException('You are not allowed to delete this review');
            }
    
            const deleted = await this._reviewRepository.findOneAndDelete({ _id: reviewId });
    
            const product = await this._productRepository.findById(review.productId);
            if (!product) {
                throw new NotFoundException('Product not found');
            }
    
            const reviewIndex = product.ratedBy.indexOf(user._id);
            if (reviewIndex !== -1) {
                product.productRate.splice(reviewIndex, 1);
                product.ratedBy.splice(reviewIndex, 1); 
            }
    
            const totalRates = product.productRate.length;
            const sumRates = product.productRate.reduce((acc, curr) => acc + curr, 0);
            product.productRateAvg = totalRates > 0 ? sumRates / totalRates : 0;
    
            const updatedProduct = await product.save();
            if (!updatedProduct) {
                throw new BadRequestException('Failed to update product rating');
            }
    
            return {
                message: 'Review deleted successfully',
                review: deleted,
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
    

}
