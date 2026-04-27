/* eslint-disable prettier/prettier */
import { JwtService } from "@nestjs/jwt";
import { TokenService } from "./Common/Services";
import { UserModel } from "./DB/Models";
import { UserRepository } from "./DB/Repository";
import { Global, Module } from "@nestjs/common";

@Global()
@Module({
  imports:[UserModel],
  controllers: [],
  providers: [UserRepository,TokenService,JwtService],
  exports: [UserRepository,TokenService,JwtService,UserModel],
})
export class GlobalModule {}