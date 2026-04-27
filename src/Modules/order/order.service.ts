/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prefer-const */

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CartRepository, CouponRepository, OrderRepository, ProductRepository } from 'src/DB/Repository';
import { CreateOrderDto } from './DTO/order.dto';
import { ProductDocumentType, UserDocumentType } from 'src/DB/Models';
import { OrderStatusTypes, PaymentMethodTypes } from 'src/Common/Types/order.types';
import { Types } from 'mongoose';
import { PaymentService } from './Service/payment.service';
import { CartService } from '../cart/cart.service';
import { RealtimeGateway } from '../gateway/gateway';


@Injectable()
export class OrderService {
    constructor(
        private readonly _orderRepository: OrderRepository,
        private readonly _cartRepository: CartRepository,
        private readonly _couponRepository: CouponRepository,
        private readonly _productRepository: ProductRepository,
        private readonly _paymentService: PaymentService,
        private readonly _cartService: CartService,
        private readonly _realtimeGateway: RealtimeGateway,


    ) { }

    //============================================================================createOrder
    async createOrder(
        user: UserDocumentType,
        body: CreateOrderDto,
    ) {
        const { phone, address, paymentMethod, couponCode } = body;

        const cart = await this._cartRepository.findOne({ userId: user._id });
        if (!cart || cart.products.length === 0) {
            throw new NotFoundException('Cart not found or empty');
        }

        let coupon;

        if (couponCode) {
            coupon = await this._couponRepository.findOne({ code: couponCode });
            if (!coupon) {
                throw new NotFoundException('Coupon not found');
            }

            const currentDate = new Date();
            if (coupon.fromDate > currentDate || coupon.toDate < currentDate) {
                throw new BadRequestException('Coupon is not valid for the current date');
            }

            if (coupon.usedBy?.includes(user._id)) {
                throw new BadRequestException('Coupon has already been used by this user');
            }

            coupon.usedBy.push(user._id);
            await coupon.save();
        }

        let totalAmount = cart.allProductsPrice;
        if (coupon) {
            const discountAmount = (coupon.discountPercent / 100) * totalAmount;
            totalAmount -= discountAmount;
        }

        const newOrder = await this._orderRepository.create({
            userId: user._id,
            cartId: cart._id,
            couponCode: coupon ? coupon.code : null,
            phone,
            address,
            paymentMethod,
            allProductsPrice: totalAmount,
            status: paymentMethod === PaymentMethodTypes.CASH ? OrderStatusTypes.PLACED : OrderStatusTypes.PENDING,
        });
        await this._cartService.clearCart(user)
        let productStock:{ productId: Types.ObjectId; stock: number }[]=[]
        for (const product of cart.products) {
            const item=await this._productRepository.findOneAndUpdate(
                { _id: product.productId },
                { $inc: { stock: -product.quantity}as any  }
            );
            if (item) {
                productStock.push({ productId: item._id, stock: item.stock });
            }       
        }
        this._realtimeGateway.emitStockChanges(productStock)

        return { message: 'Order Created Successfully', order: newOrder };
    }
    //============================================================================paymentWithStripe
    async paymentWithStripe(
        user: UserDocumentType,
        orderId: Types.ObjectId,
    ) {
        const order = await this._orderRepository.findOne({ userId: user._id, status: OrderStatusTypes.PENDING },[{path:'cartId',populate:[{path:'products.productId'}]}]);
        if (!order) {
            throw new NotFoundException('Order not found');
        }
    
        let discountAmount=0;
        let coupon;
        let stripeCouponId: string | undefined;        
        if (order.couponCode) {
            coupon = await this._couponRepository.findOne({ code: order.couponCode });
            if (coupon) {
                discountAmount = (coupon.discountPercent / 100) * order.cartId['allProductsPrice'];
                const stripeCoupon = await this._paymentService.createStripeCoupon({percent_off:coupon.discountPercent})
                stripeCouponId = stripeCoupon.id;
            }
        }
       
        const lineItems = order.cartId['products'].map((product) => ({
            price_data: {
                currency: 'egp',
                product_data: {
                    name: product.productId.productName,
                    images: [product.productId.productImage.secure_url]
                },
                unit_amount: product.productId.finalPrice * 100, 
            },
            quantity: product.quantity,
        }));
    
 
        const discounts = stripeCouponId ? [{ coupon: stripeCouponId }] : [];

    
        const session=await this._paymentService.createCheckout({
            customer_email: user.email,
            metadata: { orderId: orderId.toString() },
            line_items: lineItems, 
            discounts, 
        });
    
        return {session_url:session.url};
    }
    
    //============================================================================webhookService
    async webhookService( data) {
       console.log(data);
       const orderId=data.data.object.metadata.orderId
       const order= await this._orderRepository.findOneAndUpdate({_id:orderId},{status:OrderStatusTypes.PAID,statusHistory:{paidAt:new Date()},paymentIntent:data.data.object.payment_intent})
       return {message:'done',order};
    }
    //============================================================================cancelOrder
    async cancelOrder( 
        user:UserDocumentType,
        orderId: Types.ObjectId,
    ) {
        const order = await this._orderRepository.findOneAndUpdate(
            { 
              _id: orderId, 
              userId:user._id,
              status: { $in: [OrderStatusTypes.PENDING, OrderStatusTypes.PLACED, OrderStatusTypes.PAID] } 
            },
            {
              status: OrderStatusTypes.CANCELLED,
              statusHistory: {
                cancelledAt: new Date(),
                cancelledBy: user._id
              }
            }
          );
        
          if (!order) {
            throw new BadRequestException('Order not found');
          }
        
          if (order.paymentMethod === PaymentMethodTypes.CREDIT_CARD) {
            await this._paymentService.refund({ payment_intent: order.paymentIntent, reason: 'requested_by_customer' });
            await this._orderRepository.findOneAndUpdate(
              { _id: orderId , userId:user._id},
              {
                status: OrderStatusTypes.REFUNDED,
                statusHistory: {
                  refundedAt: new Date(),
                  refundedBy: user._id
                }
              }
            );
          }
        
        return {message:'Order Cancelled Successfully'};
    }
    //============================================================================getAllOrders
    async getAllOrders() {
        const orders = await this._orderRepository.find({})
        return {message:'Orders retrieved Successfully',orders};
    }
    
    


}
