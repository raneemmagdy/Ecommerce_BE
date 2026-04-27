/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Brand, BrandDocumentType} from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";


@Injectable()
export class BrandRepository extends DatabaseRepository<BrandDocumentType>{
    constructor(@InjectModel(Brand.name) private readonly _brandModel:Model<BrandDocumentType>){
        super(_brandModel)
    }
}