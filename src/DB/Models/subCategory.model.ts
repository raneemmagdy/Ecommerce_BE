/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import slugify from 'slugify'
import { Category, User } from "./index";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class SubCategory {
    @Prop({ type: String, trim: true, required: true, minlength: 2 ,unique:true})
    subCategoryName: string;
    @Prop({ type: String, required: true, default: function () { return slugify(this.subCategoryName, { lower: true, trim: true, replacement: '-' }) } })
    SubCategorySlug: string;
    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    addedBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: Category.name, required: true })
    category: Types.ObjectId;
    @Prop({ type: Object })
    subCategoryImage: object;
    @Prop({ type: String })
    folderId: string;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory)
export type SubCategoryDocumentType = HydratedDocument<SubCategory>
export const SubCategoryModel = MongooseModule.forFeature([{ name: SubCategory.name, schema: SubCategorySchema }])