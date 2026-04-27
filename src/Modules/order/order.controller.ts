/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { Body, Controller, Param, Post, Put, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { OrderService } from './order.service';
import { User } from 'src/Common/Decorators';
import { AuthenticationGuard } from 'src/Common/Guards';
import { UserDocumentType } from 'src/DB/Models';
import { CreateOrderDto, OrderIdDto } from './DTO/order.dto';
import { ApiSecurity, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('order')
export class OrderController {
  constructor(private readonly _orderService: OrderService) {}
  //============================================================================createOrder
      @UseGuards(AuthenticationGuard)
      @ApiSecurity('user-token')
      @ApiSecurity('admin-token')
      @Post()
      @ApiOperation({summary:"Create Order"})
      @UsePipes(new ValidationPipe({}))
      createOrder(
          @User() user: UserDocumentType,
          @Body() body: CreateOrderDto,

      ) {
          return this._orderService.createOrder(user, body);
      }
  //============================================================================paymentWithStripe
      @UseGuards(AuthenticationGuard)
      @ApiSecurity('user-token')
      @ApiSecurity('admin-token')
      @Post('payment/:orderId')
      @UsePipes(new ValidationPipe({}))
      @ApiParam({ name: 'orderId', required: true, description: 'The ID of the Order' })
      @ApiOperation({summary:"Payment With Stripe"})
      paymentWithStripe(
          @User() user: UserDocumentType,
          @Param() param: OrderIdDto,

      ) {
          return this._orderService.paymentWithStripe(user, param.orderId);
      }
  //============================================================================webhook
      @Post('webhook')
      @ApiOperation({summary:"Handle Webhook"})
      webHookService(@Body() data) {
          return this._orderService.webhookService(data);
      }

  //============================================================================cancelOrder
  @UseGuards(AuthenticationGuard)
  @ApiSecurity('user-token')
  @ApiSecurity('admin-token')
  @Put('cancel/:orderId')
  @UsePipes(new ValidationPipe({}))
  @ApiOperation({summary:"Cancel Order By Id"})
  @ApiParam({ name: 'orderId', required: true, description: 'The ID of the Order' })
  cancelOrder(
      @User() user: UserDocumentType,
      @Param() param: OrderIdDto,

  ) {
      return this._orderService.cancelOrder(user, param.orderId);
  }
}
