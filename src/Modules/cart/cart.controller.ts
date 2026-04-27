/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Param, Patch, Post, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { CartService } from './cart.service';
import { User } from 'src/Common/Decorators';
import { AuthenticationGuard } from 'src/Common/Guards';
import { UserDocumentType } from 'src/DB/Models';
import { AddToCartDto, ProductAndCartDto, UpdateQuantityDto } from './DTO/cart.dto';
import { ApiSecurity, ApiOperation, ApiParam } from '@nestjs/swagger';


@Controller('cart')
export class CartController {
  constructor(private readonly _cartService: CartService) { }

  //============================================================================addToCart
  @Post()
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({summary:"Add To Cart"})
  async addToCart(@User() user: UserDocumentType, @Body() body: AddToCartDto) {
    return this._cartService.addToCart(user, body)
  }
  //============================================================================removeFromCart
  @Delete(":cartId/product/:productId")
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @ApiParam({ name: 'cartId', required: true, description: 'The ID of the Cart' })
  @ApiOperation({summary:"Remove From Cart"})
  async removeFromCart(@User() user: UserDocumentType, @Param() param: ProductAndCartDto) {
    return this._cartService.removeFromCart(user, param.cartId, param.productId)
  }
  //============================================================================updateQuantityCart
  @Patch(":cartId/product/:productId")
  @ApiOperation({summary:"Update Quantity Cart"})
  @ApiParam({ name: 'productId', required: true, description: 'The ID of the product' })
  @ApiParam({ name: 'cartId', required: true, description: 'The ID of the Cart' })
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @UsePipes(new ValidationPipe({}))
  async updateQuantityCart(@User() user: UserDocumentType, @Param() param: ProductAndCartDto, @Body() body: UpdateQuantityDto) {
    return this._cartService.updateQuantityCart(user, param.cartId, param.productId, body)
  }
  //============================================================================clearCart
  @Delete("clear")
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @ApiOperation({summary:"Clear Cart"})
  async clearCart(@User() user: UserDocumentType) {
    return this._cartService.clearCart(user);
  }
}
