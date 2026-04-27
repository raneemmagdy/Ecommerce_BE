/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { User, UserDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";

@Injectable()
export class UserRepository extends DatabaseRepository<UserDocumentType>{
    constructor(@InjectModel(User.name) private readonly _userModel:Model<UserDocumentType>){
        super(_userModel)
    }
}