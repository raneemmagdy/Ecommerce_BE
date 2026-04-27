/* eslint-disable prettier/prettier */
/* eslint-disable no-useless-escape */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { Product, User } from "./index";
@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Cart {

    @Prop({ type: Types.ObjectId, ref: User.name, required: true })
    userId: Types.ObjectId;

    @Prop({
        type: [{
            productId: { type: Types.ObjectId ,ref:Product.name},
            quantity: { type: Number ,required:true,min: 1 },
            finalPrice: { type: Number ,required:true,min: 0 }
        }]
    })
    products: { productId: Types.ObjectId, quantity: number, finalPrice: number }[];

    @Prop({ type: Number })
    allProductsPrice:number

}

export const CartSchema = SchemaFactory.createForClass(Cart)
export type CartDocumentType = HydratedDocument<Cart>
export const CartModel = MongooseModule.forFeatureAsync([{ name: Cart.name, 
    useFactory(){
        CartSchema.pre('save', function (next) {
            this.allProductsPrice = this.products.reduce((acc, prod) => acc + (prod.finalPrice * prod.quantity),0);
            next()
        })
          
        return CartSchema
    }
}])