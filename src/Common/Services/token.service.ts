/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService, JwtSignOptions, JwtVerifyOptions } from "@nestjs/jwt";
import { JwtPayload } from 'jsonwebtoken';
import { TokenTypes } from "../Types";
import { UserRepository } from "src/DB/Repository";

@Injectable()
export class TokenService{
    constructor(
        private readonly JwtService:JwtService,
        private readonly _userRepository: UserRepository
    ){}
    generateToken(payload:JwtPayload,option:JwtSignOptions):string{
        return this.JwtService.sign(payload,option)
    }
    verifyToken(token:string,option:JwtVerifyOptions):JwtPayload{
        return this.JwtService.verify(token,option)
    }

    async decodeToken({
        authorization,
        tokenType,
      }: {
        authorization: string;
        tokenType: string;
      }) {
        if (!authorization) {
          throw new UnauthorizedException('Token not found');
        }
    
        const [prefix, token] = authorization.split(' ');
        if (!prefix || !token) {
          throw new UnauthorizedException('Invalid token format');
        }
    
        let JWT_SECRET: string | undefined;
        if (prefix === process.env.PREFIX_FOR_USER) {
          JWT_SECRET =
            tokenType === TokenTypes.access
              ? process.env.ACCESS_JWT_SECRET_USER
              : process.env.REFRESH_JWT_SECRET_USER;
        } else if (prefix === process.env.PREFIX_FOR_ADMIN) {
          JWT_SECRET =
            tokenType === TokenTypes.access
              ? process.env.ACCESS_JWT_SECRET_ADMIN
              : process.env.REFRESH_JWT_SECRET_ADMIN;
        } else {
          throw new ForbiddenException('Invalid token prefix. Unauthorized access.');
        }
    
        if (!JWT_SECRET) {
          throw new UnauthorizedException('JWT secret is not configured');
        }
    
        try {
          const payload = await this.JwtService.verifyAsync(token, { secret: JWT_SECRET });
    
          if (!payload?.email || !payload?.id) {
            throw new UnauthorizedException('Invalid token payload');
          }
    
          const user = await this._userRepository.findById(payload.id);
          if (!user) {
            throw new UnauthorizedException('User not found');
          }
    
          if (user.isDeleted) {
            throw new ForbiddenException('User is deleted (Soft Delete)');
          }
    
          if (user?.changedPasswordAt && user.changedPasswordAt.getTime() > payload.iat * 1000) {
            throw new UnauthorizedException('Password was updated after this token was issued. Please log in again.');
          }
    
          return user;
        } catch (error) {
          throw new UnauthorizedException(error);
        }
      }
}