/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable no-case-declarations */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { TokenService } from '../Services';
import { reachToken } from '../Utils/socket.auth';


@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(private readonly _tokenService: TokenService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {

    let request;
    let authorization;


    switch (context.getType()) {
      case "http":
        const ctx = context.switchToHttp();
        request = ctx.getRequest()
        authorization = request.headers.authorization
        break;
      case "ws":
        const ws_ctx = context.switchToWs()
        request = ws_ctx.getClient()
        authorization = reachToken(request)
        break;


      default:
        break;
    }
    if (!authorization) return false

    const user = await this._tokenService.decodeToken({
      authorization,
      tokenType: 'access',
    });

    request.user = user;
    return true;
  }
}
