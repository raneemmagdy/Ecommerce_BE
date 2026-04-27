/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { CartModel, CouponModel, OrderModel, ProductModel } from 'src/DB/Models';
import { CartRepository, CouponRepository, OrderRepository, ProductRepository } from './../../DB/Repository';
import { PaymentService } from './Service/payment.service';
import { CartService } from '../cart/cart.service';
import { RealtimeGateway } from '../gateway/gateway';

@Module({
  imports:[OrderModel,CartModel,CouponModel,ProductModel],
  controllers: [OrderController],
  providers: [OrderService,OrderRepository,CartRepository,CouponRepository,PaymentService,CartService,CartRepository,ProductRepository,RealtimeGateway],
  exports: [OrderService,OrderRepository,CartRepository,CouponRepository,PaymentService,CartService,CartRepository,ProductRepository,RealtimeGateway]
})
export class OrderModule {}
