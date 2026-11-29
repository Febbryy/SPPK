import { SetMetadata } from "@nestjs/common";//SetMetadata digunakan untuk menempelkan informasi tambahan (metadata) pada sebuah class atau method.
import { Role } from "../enum/enum.role";

export const ROLES_KEY = 'roles'
export const Roles = (...roles : Role[]) => SetMetadata(ROLES_KEY, roles)