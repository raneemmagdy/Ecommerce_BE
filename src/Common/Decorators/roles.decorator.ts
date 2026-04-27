/* eslint-disable prettier/prettier */
import { SetMetadata } from "@nestjs/common"
import { UserRoles } from "../Types"

export const ROLES_KEY='roles'
export const Roles=(...roles:UserRoles[])=>SetMetadata(ROLES_KEY,roles);