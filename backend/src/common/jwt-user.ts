import { Role } from './enums';

export interface JwtUser {
  sub: number;
  email: string;
  name: string;
  role: Role;
}
