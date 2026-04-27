/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Review, ReviewDocumentType} from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";


@Injectable()
export class ReviewRepository extends DatabaseRepository<ReviewDocumentType>{
    constructor(@InjectModel(Review.name) private readonly _reviewModel:Model<ReviewDocumentType>){
        super(_reviewModel)
    }
}