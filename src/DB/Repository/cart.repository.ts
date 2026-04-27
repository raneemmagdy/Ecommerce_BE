/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Cart, CartDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";

@Injectable()
export class CartRepository extends DatabaseRepository<CartDocumentType>{
    constructor(@InjectModel(Cart.name) private readonly _cartModel:Model<CartDocumentType>){
        super(_cartModel)
    }
}