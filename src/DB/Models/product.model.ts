/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import slugify from 'slugify'
import { Brand, Category, SubCategory, User } from "./index";
import { ProductSize, ProductStatus } from "src/Common/Types/product.types";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Product {
    @Prop({ type: String, trim: true, required: true, minlength: 2 })
    productName: string;
    @Prop({ type: String, trim: true, required: true, minlength: 2 })
    description: string;
    @Prop({ type: String, required: true, default: function () { return slugify(this.productName, { lower: true, trim: true, replacement: '-' }) } })
    productSlug: string;
    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    addedBy: Types.ObjectId;
    @Prop({ type: [Types.ObjectId], ref: User.name })
    ratedBy: Types.ObjectId[];
    @Prop({ type: Types.ObjectId, ref: Category.name, required: true })
    category: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: SubCategory.name, required: true })
    subCategory: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: Brand.name, required: true })
    brand: Types.ObjectId;
    @Prop({ type: [Object] })
    productGallery: object[];
    @Prop({ type: Object, required: true })
    productImage: object;
    @Prop({ type: String })
    folderId: string;
    @Prop({ type: [String],
        set: (value: string[] | string) => {
            if (typeof value === 'string') {
              return value.split(',').map(v => v.trim());
            }
            return value;
        }
     })
    colors: string[];
    @Prop({ type: Number, required: true, default: 1 })
    stock: number;
    @Prop({ type: Number, required: true, min: 1 })
    originalPrice: number;
    @Prop({ type: Number, required: true, min: 0, max: 100 })
    discountPercent: number;
    @Prop({ type: Number, required: true, min: 1 })
    finalPrice: number;
    @Prop({
        type: [String],
        enum: ProductSize,
        default: [],
        set: (value: string[] | string) => {
          if (typeof value === 'string') {
            return value.split(',').map(v => v.trim());
          }
          return value;
        }
    })
    productSize: ProductSize[];
    @Prop({ type: [Number], default: [] })
    productRate: number[];
    @Prop({ type: Number })
    productRateAvg: number;
    @Prop({ type: Number })
    quantity: number;
    @Prop({ type: String, enum: ProductStatus, default: ProductStatus.IN_STOCK })
    productStatus: ProductStatus;
}

export const ProductSchema = SchemaFactory.createForClass(Product)
export type ProductDocumentType = HydratedDocument<Product>
export const ProductModel = MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }])