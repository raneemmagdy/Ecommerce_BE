/* eslint-disable prettier/prettier */
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { User } from 'src/Common/Decorators';
import { AuthenticationGuard } from 'src/Common/Guards';
import { UserDocumentType } from 'src/DB/Models';
import { ApiOperation, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { WishlistService } from './wishlist.service';
import { ProductIdDto } from '../product/DTO/product.dto';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly _wishListService: WishlistService) { }

  //============================================================================ addToWishList
  @Post(':productId')
  @UseGuards(AuthenticationGuard)
  @UsePipes(new ValidationPipe({}))
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @ApiOperation({ summary: 'Add to Wishlist' })
  async addToWishList(
    @User() user: UserDocumentType,
    @Param() param: ProductIdDto,
  ) {
    return this._wishListService.addToWishList(user, param.productId);
  }

  //============================================================================ clearWishList
  @Delete('clear')
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @ApiOperation({ summary: 'Clear Wishlist' })
  async clearWishList(@User() user: UserDocumentType) {
    return this._wishListService.clearWishList(user);
  }


  //============================================================================ removeFromWishList
  @Delete(':productId')
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @ApiOperation({ summary: 'Remove from Wishlist' })
  @UsePipes(new ValidationPipe({}))
  async removeFromWishList(
    @User() user: UserDocumentType,
    @Param() param: ProductIdDto,
  ) {
    return this._wishListService.removeFromWishList(user, param.productId);
  }


  //============================================================================ getMyWishList
  @Get()
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @ApiOperation({ summary: 'Get My Wishlist' })
  async getMyWishList(@User() user: UserDocumentType) {
    return this._wishListService.getMyWishList(user);
  }
}
