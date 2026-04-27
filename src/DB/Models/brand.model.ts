/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import slugify from 'slugify'
import { Category, SubCategory, User } from "./index";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Brand {
    @Prop({ type: String, trim: true, required: true, minlength: 2,unique:true })
    brandName: string;
    @Prop({ type: String, required: true, default: function () { return slugify(this.brandName, { lower: true, trim: true, replacement: '-' }) } })
    BrandSlug: string;
    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    addedBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: Category.name, required: true })
    category: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: SubCategory.name, required: true })
    subCategory: Types.ObjectId;
    @Prop({ type: Object })
    brandImage: object;
    @Prop({ type: String })
    folderId: string;

}

export const BrandSchema = SchemaFactory.createForClass(Brand)
export type BrandDocumentType = HydratedDocument<Brand>
export const BrandModel = MongooseModule.forFeature([{ name: Brand.name, schema: BrandSchema }])