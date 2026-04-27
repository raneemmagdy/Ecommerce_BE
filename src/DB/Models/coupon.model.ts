/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "./index";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Coupon {
    @Prop({ type: String, trim: true, required: true, minlength: 2,unique:true })
    code: string;

    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    addedBy: Types.ObjectId;

    @Prop({ type: Number, required: true, min: 1, max: 100 })
    discountPercent: number;

    @Prop({ type: Date, required: true})
    fromDate: Date;

    @Prop({ type: Date, required: true})
    toDate: Date;

    @Prop({ type: [Types.ObjectId], ref: User.name })
    usedBy: Types.ObjectId[];
   
}

export const CouponSchema = SchemaFactory.createForClass(Coupon)
export type CouponDocumentType = HydratedDocument<Coupon>
export const CouponModel = MongooseModule.forFeature([{ name: Coupon.name, schema: CouponSchema }])