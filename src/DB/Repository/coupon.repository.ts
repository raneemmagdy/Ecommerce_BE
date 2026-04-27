/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Coupon, CouponDocumentType} from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";


@Injectable()
export class CouponRepository extends DatabaseRepository<CouponDocumentType>{
    constructor(@InjectModel(Coupon.name) private readonly _couponModel:Model<CouponDocumentType>){
        super(_couponModel)
    }
}