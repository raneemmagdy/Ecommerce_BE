/* eslint-disable prettier/prettier */
import { applyDecorators, UseGuards } from "@nestjs/common";
import { UserRoles } from "../Types";
import { Roles } from "./roles.decorator";
import { AuthenticationGuard, AuthorizationGuard } from "../Guards";

export function Auth(...roles:UserRoles[]){
    return applyDecorators(
        Roles(...roles),
        UseGuards(AuthenticationGuard,AuthorizationGuard)
    )
}