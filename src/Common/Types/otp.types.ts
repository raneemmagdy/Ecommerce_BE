/* eslint-disable prettier/prettier */
import { Types } from "mongoose";

export enum OTPTypes{
  confirmation='confirmation',
  resetPassword='resetPassword'
}

export interface IOtpOptions{
    OTP:string;
    otpType:OTPTypes;
    expireIn?:Date;
    userId:Types.ObjectId
}