/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Category, CategoryDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";

@Injectable()
export class CategoryRepository extends DatabaseRepository<CategoryDocumentType>{
    constructor(@InjectModel(Category.name) private readonly _categoryModel:Model<CategoryDocumentType>){
        super(_categoryModel)
    }
}