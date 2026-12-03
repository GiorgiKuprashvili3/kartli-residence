import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Role } from '../common/enums';
import { JwtUser } from '../common/jwt-user';

export const ROLES_KEY = 'roles';
/** Limit a route to these roles. Use together with JwtAuthGuard. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
/** The logged-in user from the JWT. */
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user as JwtUser,
);
