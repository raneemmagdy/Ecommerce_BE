/* eslint-disable prettier/prettier */
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import {  Product, User } from "./index";

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class WishList {

    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    userId: Types.ObjectId;

    @Prop({ type: [{ type: Types.ObjectId, ref:Product.name }] })
    products: Types.ObjectId[];
    
}

export const WishListSchema = SchemaFactory.createForClass(WishList);
export type WishListDocumentType = HydratedDocument<WishList>;
export const WishListModel = MongooseModule.forFeature([{
    name: WishList.name,
    schema:WishListSchema
}]);
