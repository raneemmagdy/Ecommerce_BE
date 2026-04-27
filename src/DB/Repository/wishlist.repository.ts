/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { WishList, WishListDocumentType} from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";


@Injectable()
export class WishListRepository extends DatabaseRepository<WishListDocumentType>{
    constructor(@InjectModel(WishList.name) private readonly _wishListModel:Model<WishListDocumentType>){
        super(_wishListModel)
    }
}