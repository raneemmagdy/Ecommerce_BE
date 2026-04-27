/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartModel, ProductModel } from 'src/DB/Models';
import { CartRepository } from 'src/DB/Repository/cart.repository';
import { ProductRepository } from 'src/DB/Repository';

@Module({
  imports:[CartModel,ProductModel],
  controllers: [CartController],
  providers: [CartService,CartRepository,ProductRepository],
})
export class CartModule {}
