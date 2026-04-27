/* eslint-disable prettier/prettier */
import { Module } from "@nestjs/common";
import { UserService } from "./user.service";
import { UserController } from "./user.controller";
import { OTPModel } from "src/DB/Models";
import { OTPRepository } from "src/DB/Repository";


@Module({
    imports:[OTPModel],
    controllers:[UserController],
    providers:[UserService,OTPRepository]
})

export class UserModule {}