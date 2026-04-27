/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { SubCategory, SubCategoryDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";

@Injectable()
export class SubCategoryRepository extends DatabaseRepository<SubCategoryDocumentType>{
    constructor(@InjectModel(SubCategory.name) private readonly _subCategoryModel:Model<SubCategoryDocumentType>){
        super(_subCategoryModel)
    }
}