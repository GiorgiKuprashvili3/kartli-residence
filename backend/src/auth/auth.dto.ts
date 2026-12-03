import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { Role } from '../common/enums';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() @MinLength(6) password: string;
}

export class CreateUserDto {
  @IsEmail() email: string;
  @IsString() @MinLength(2) name: string;
  @IsString() @MinLength(8) password: string;
  @IsEnum(Role) role: Role;
}
