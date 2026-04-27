/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { Cart, Coupon, User } from "./index";
import { OrderStatusTypes, PaymentMethodTypes } from "src/Common/Types/order.types";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Order {

    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    userId: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: Cart.name, required: true })
    cartId: Types.ObjectId;
    @Prop({ type: String, ref: Coupon.name })
    couponCode: string;
    @Prop({ type: String, required: true })
    phone: string;
    @Prop({ type: String, required: true })
    address: string;
    @Prop({ type: Number })
    allProductsPrice: number
    @Prop({ type: String, enum: PaymentMethodTypes, required: true })
    paymentMethod: PaymentMethodTypes;
    @Prop({ type: String, enum: OrderStatusTypes })
    status: OrderStatusTypes;
    @Prop({
        type: Date,
        default: Date.now() + 3 * 24 * 60 * 60 * 1000,
      })
      arrivedAt: Date;
      
      @Prop({
        type: {
          paidAt: Date,
          deliveredAt: Date,
          deliveredBy: { type: Types.ObjectId, ref: User.name },
          cancelledAt: Date,
          cancelledBy: { type: Types.ObjectId, ref: User.name },
          refundedAt: Date,
          refundedBy: { type: Types.ObjectId, ref: User.name },
        },
      })
      statusHistory: object;
    @Prop({ type: String})
    paymentIntent:string
    
}

export const OrderSchema = SchemaFactory.createForClass(Order)
export type OrderDocumentType = HydratedDocument<Order>
export const OrderModel = MongooseModule.forFeatureAsync([{
    name: Order.name,
    useFactory() {
        return OrderSchema
    }
}])