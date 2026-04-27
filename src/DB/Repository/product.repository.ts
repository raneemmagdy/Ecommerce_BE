/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Product, ProductDocumentType} from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";


@Injectable()
export class ProductRepository extends DatabaseRepository<ProductDocumentType>{
    constructor(@InjectModel(Product.name) private readonly _productModel:Model<ProductDocumentType>){
        super(_productModel)
    }
}