/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable no-case-declarations */
import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UserRoles } from "../Types";
import { ROLES_KEY } from "../Decorators/index";


@Injectable()
export class AuthorizationGuard implements CanActivate {
    constructor(private reflector: Reflector) { }
    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.get<UserRoles[]>(ROLES_KEY, context.getHandler())
        if (!requiredRoles.length) {
            throw new BadRequestException("Roles not defined for this route");
        }
        let user;
        switch (context.getType()) {
            case "http":
                const request = context.switchToHttp().getRequest()
                user = request.user
                break;

            case "ws":
                const ws_request = context.switchToWs().getClient()
                user = ws_request.user
                break;

            default:
                break;
        }
        if (!user) {
            throw new ForbiddenException("User not found");
        }
        if (!requiredRoles.includes(user.role)) {
            throw new ForbiddenException("Access denied. Insufficient permissions");
        }

        return true
    }
}