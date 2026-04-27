/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Order, OrderDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";

@Injectable()
export class OrderRepository extends DatabaseRepository<OrderDocumentType>{
    constructor(@InjectModel(Order.name) private readonly _orderModel:Model<OrderDocumentType>){
        super(_orderModel)
    }
}