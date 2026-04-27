/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import slugify from 'slugify'
import { User } from "./index";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Category {
    @Prop({ type: String, trim: true, required: true, minlength: 2 ,unique:true,lowercase:true})
    categoryName: string;
    @Prop({ type: String, required: true, default: function () { return slugify(this.categoryName, { lower: true, trim: true, replacement: '-' }) } })
    categorySlug: string;
    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    addedBy: Types.ObjectId;
    @Prop({ type: Object })
    categoryImage: object;
    @Prop({ type: String })
    folderId: string;

}

export const CategorySchema = SchemaFactory.createForClass(Category)
export type CategoryDocumentType = HydratedDocument<Category>
export const CategoryModel = MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }])