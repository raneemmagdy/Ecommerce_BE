/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CartRepository } from 'src/DB/Repository/cart.repository';
import { UserDocumentType } from 'src/DB/Models';
import { AddToCartDto, UpdateQuantityDto } from './DTO/cart.dto';
import { ProductRepository } from 'src/DB/Repository';
import { Types } from 'mongoose';

@Injectable()
export class CartService {

    constructor(
        private readonly _cartRepository: CartRepository,
        private readonly _productRepository: ProductRepository

    ) { }
    //============================================================================ addToCart
    async addToCart(user: UserDocumentType, body: AddToCartDto) {
        try {
            const { productId, quantity } = body;

            const product = await this._productRepository.findById(productId);
            if (!product) {
                throw new NotFoundException('Product not found');
            }
            if (product.stock < quantity) {
                throw new BadRequestException(`Only ${product.stock} items available in stock`);
            }

            const finalPrice = product.finalPrice;

            let cart = await this._cartRepository.findOne({ userId: user._id });

            if (!cart) {
                cart = await this._cartRepository.create({
                    userId: user._id,
                    products: [{ productId, quantity, finalPrice }],
                });
            } else {
                const existingProd = cart.products.find((p) =>
                    p.productId.equals(productId)
                );

                if (existingProd) {
                    throw new BadRequestException('Product already exist in Cart')
                } else {
                    cart.products.push({ productId, quantity, finalPrice });
                }

                await cart.save();
            }

            return {
                message: 'Product added to cart successfully',
                cart
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================================ removeFromCart
    async removeFromCart(user: UserDocumentType, cartId: Types.ObjectId, productId: Types.ObjectId) {
        try {
            const cart = await this._cartRepository.findById(cartId);

            if (!cart) {
                throw new NotFoundException('Cart not found');
            }

            if (String(cart.userId) !== String(user._id)) {
                throw new ForbiddenException('You are not allowed to modify this cart');
            }

            const productIndex = cart.products.findIndex((p) => p.productId.equals(productId));

            if (productIndex === -1) {
                throw new NotFoundException('Product not found in cart');
            }

            cart.products.splice(productIndex, 1); 

            await cart.save(); 

            return {
                message: 'Product removed from cart successfully',
                cart,
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================================ updateQuantityCart
    async updateQuantityCart(user: UserDocumentType, cartId: Types.ObjectId, productId: Types.ObjectId, body: UpdateQuantityDto) {
        try {
          const{quantity}=body
          const cart = await this._cartRepository.findById(cartId);
      
          if (!cart) {
            throw new NotFoundException('Cart not found');
          }
      
          if (String(cart.userId) !== String(user._id)) {
            throw new ForbiddenException('You are not allowed to modify this cart');
          }
      
          const productInCart = cart.products.find((p) => p.productId.equals(productId));
      
          if (!productInCart) {
            throw new NotFoundException('Product not found in cart');
          }
          
          const product = await this._productRepository.findById(productId);
          if (!product) {
            throw new NotFoundException(`product not found`);
          }
          if (product.stock < quantity) {
            throw new BadRequestException(`Only ${product?.stock} items available in stock`);
          }
          if (productInCart.quantity === quantity) {
            throw new BadRequestException('Same Quantity, please provide a different quantity to update it');
          }
      
      
          productInCart.quantity = quantity;
          await cart.save(); 
      
          return {
            message: 'Product quantity updated successfully',
            cart,
          };
        } catch (error) {
          throw new InternalServerErrorException(error);
        }
    }
    //============================================================================ clearCart
    async clearCart(user: UserDocumentType) {
        try {
          const cart = await this._cartRepository.findOne({ userId: user._id });
      
          if (!cart) {
            throw new NotFoundException('Cart not found');
          }
      
          cart.products = [];
          cart.allProductsPrice = 0;
          await cart.save();
      
          return {
            message: 'Cart cleared successfully',
            cart,
          };
        } catch (error) {
          throw new InternalServerErrorException(error);
        }
    }
      
      


}
