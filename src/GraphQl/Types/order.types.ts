/* eslint-disable prettier/prettier */
import { Field, ID, ObjectType } from "@nestjs/graphql";
import { Types } from "mongoose";
import { OrderStatusTypes, PaymentMethodTypes } from "src/Common/Types";
import { Order } from "src/DB/Models";


@ObjectType()
export class StatusHistoryTypes {
  @Field(() => Date, { nullable: true })
  paidAt?: Date;

  @Field(() => Date, { nullable: true })
  deliveredAt?: Date;

  @Field(() => ID, { nullable: true })
  deliveredBy?: Types.ObjectId;

  @Field(() => Date, { nullable: true })
  cancelledAt?: Date;

  @Field(() => ID, { nullable: true })
  cancelledBy?: Types.ObjectId;

  @Field(() => Date, { nullable: true })
  refundedAt?: Date;

  @Field(() => ID, { nullable: true })
  refundedBy?: Types.ObjectId;
}



@ObjectType()
export class OrderTypes implements Partial<Order>{
  @Field(() => ID)
  userId: Types.ObjectId;

  @Field(() => ID)
  cartId: Types.ObjectId;

  @Field({ nullable: true })
  couponCode?: string;

  @Field()
  phone: string;

  @Field()
  address: string;

  @Field({ nullable: true })
  allProductsPrice?: number;

  @Field(() => String)
  paymentMethod: PaymentMethodTypes;

  @Field(() => String, { nullable: true })
  status?: OrderStatusTypes;

  @Field(() => Date, { nullable: true })
  arrivedAt?: Date;

  @Field(() => StatusHistoryTypes, { nullable: true })
  statusHistory?: StatusHistoryTypes;

  @Field({ nullable: true })
  paymentIntent?: string;
}


