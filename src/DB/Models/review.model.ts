/* eslint-disable prettier/prettier */
import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User, Product, Order } from './index';

@Schema({ timestamps: true })
export class Review {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  user: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rate: number;

  @Prop({ type: String })
  comment: string;

  @Prop({ type: Types.ObjectId, ref: Order.name, required: true })
  orderId: Types.ObjectId;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
export type ReviewDocumentType = HydratedDocument<Review>;

export const ReviewModel = MongooseModule.forFeatureAsync([
  {
    name: Review.name,
    useFactory() {
      return ReviewSchema;
    },
  },
]);
