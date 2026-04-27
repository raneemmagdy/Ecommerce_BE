/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { UserDocumentType } from 'src/DB/Models';
import { ProductRepository, WishListRepository } from 'src/DB/Repository';

@Injectable()
export class WishlistService {
    constructor(
        private readonly _wishListRepository: WishListRepository,
        private readonly _productRepository: ProductRepository,
    ) { }

    //============================================================================ addToWishList
    async addToWishList(user: UserDocumentType, productId: Types.ObjectId) {
        try {
            const product = await this._productRepository.findById(productId);
            if (!product) {
                throw new NotFoundException('Product not found');
            }

            let wishList = await this._wishListRepository.findOne({ userId: user._id });

            if (!wishList) {
                wishList = await this._wishListRepository.create({
                    userId: user._id,
                    products: [productId],
                });
            } else {
                const alreadyInList = wishList.products.some((id) =>
                    new Types.ObjectId(id).equals(productId)
                );
                if (alreadyInList) {
                    throw new BadRequestException('Product already exists in wishlist');
                }

                wishList.products.push(productId);
                await wishList.save();
            }

            return {
                message: 'Product added to wishlist successfully',
                wishList,
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }


    //============================================================================ removeFromWishList
    async removeFromWishList(user: UserDocumentType, productId: Types.ObjectId) {
        try {
            const wishList = await this._wishListRepository.findOne({ userId: user._id });

            if (!wishList) {
                throw new NotFoundException('Wishlist not found');
            }

            const index = wishList.products.findIndex((id) =>  new Types.ObjectId(id).equals(productId));
            if (index === -1) {
                throw new NotFoundException('Product not found in wishlist');
            }

            wishList.products.splice(index, 1);
            await wishList.save();

            return {
                message: 'Product removed from wishlist successfully',
                wishList
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    //============================================================================ clearWishList
    async clearWishList(user: UserDocumentType) {
        try {
            
            const wishList = await this._wishListRepository.findOne({ userId: user._id });

            if (!wishList) {
                throw new NotFoundException('Wishlist not found');
            }

            wishList.products = [];
            await wishList.save();

            return {
                message: 'Wishlist cleared successfully',
                wishList
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    //============================================================================ getMyWishList
    async getMyWishList(user: UserDocumentType) {
        try {
            const wishList = await this._wishListRepository.findOne(
                { userId: user._id },
                [{ path: 'userId' },{ path: 'products', model: 'Product' } ]
            );
            if (!wishList) {
                throw new NotFoundException('Wishlist not found');
            }

            return {
                message: 'WishList retrieved successfully.',
                wishList
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
}
