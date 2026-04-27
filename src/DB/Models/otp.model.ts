/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "./index";
import { OTPTypes } from "src/Common/Types/index";

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class OTP {
    @Prop({ type: String, required: true })
    OTP: string;
    @Prop({ type: String, required: true ,enum:OTPTypes})
    otpType: string;
    @Prop({ type: Date, required: true })
    expireIn: Date;
    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    userId: Types.ObjectId;

}

export const OTPSchema = SchemaFactory.createForClass(OTP)
export type OTPDocumentType = HydratedDocument<OTP>
export const OTPModel = MongooseModule.forFeature([{ name: OTP.name, schema: OTPSchema }])