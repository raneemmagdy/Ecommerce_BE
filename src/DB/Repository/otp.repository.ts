/* eslint-disable prettier/prettier */
/* eslint-disable no-empty-pattern */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { OTP, OTPDocumentType } from "../Models/index";
import { Model } from "mongoose";
import { DatabaseRepository } from "./index";
import { IOtpOptions } from "src/Common/Types";

@Injectable()
export class OTPRepository extends DatabaseRepository<OTPDocumentType> {
    constructor(@InjectModel(OTP.name) private readonly _otpModel: Model<OTPDocumentType>) {
        super(_otpModel)
    }
    createOTP({ OTP, otpType, expireIn, userId }: IOtpOptions) {
        return this._otpModel.create({
            OTP,
            otpType,
            expireIn: expireIn || new Date(Date.now() + 1000 * 60 * 10),
            userId
        })
    }
}