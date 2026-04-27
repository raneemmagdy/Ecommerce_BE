/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistController } from './wishlist.controller';
import { ProductModel, WishListModel } from 'src/DB/Models';
import { ProductRepository, WishListRepository } from 'src/DB/Repository';

@Module({
  imports:[WishListModel,ProductModel],
  controllers: [WishlistController],
  providers: [WishlistService,ProductRepository,WishListRepository],
})
export class WishlistModule {}
