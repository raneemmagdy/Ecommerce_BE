/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */

import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { Encrypt, Hash } from "src/Common/Security/index";
import { UserGender, UserRoles } from "src/Common/Types/index";

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class User {
    @Prop({ type: String, trim: true, required: true, minlength: 3, maxlength: 500 })
    name: string;
    @Prop({ type: String, unique: true, trim: true, required: true, match: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/ })
    email: string;
    @Prop({ type: String, required: true, min: 8 })
    password: string
    @Prop({ type: Date, required: true })
    DOB: Date;
    @Prop({ type: String, enum: UserRoles, default: UserRoles.user })
    role: UserRoles
    @Prop({ type: String, required: true })
    phone: string
    @Prop({ type: String, required: true })
    address: string
    @Prop({ type: Boolean })
    isDeleted: boolean;
    @Prop({ type: Boolean })
    isConfirmed: boolean;
    @Prop({ type: String, enum: UserGender })
    gender: string
    @Prop({ type: Date })
    changedPasswordAt: Date
}

export const UserSchema = SchemaFactory.createForClass(User)
export type UserDocumentType = HydratedDocument<User>
export const UserModel = MongooseModule.forFeatureAsync([{
    name: User.name,
    useFactory() {

        UserSchema.pre('save', function (next) {
            if (this.isModified('password')) {
                this.password = Hash(this.password);
            }
            if (this.isModified('phone')) {
                this.phone = Encrypt(this.phone);
            }
            next()
        })
        return UserSchema
    }
}])


export const connectedUsers= new Map()