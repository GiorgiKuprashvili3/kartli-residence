import { IsEmail, IsEnum, IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { LeadStatus } from '../../common/enums';

export class CreateLeadDto {
  @IsString() @Length(2, 80) name: string;
  @Matches(/^[+\d\s()-]{6,20}$/, { message: 'phone must be a valid phone number' }) phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MaxLength(1000) message?: string;
  @IsOptional() @IsString() @MaxLength(10) unitCode?: string;
  @IsOptional() @IsString() @MaxLength(10) parkingCode?: string;
  @IsOptional() @IsIn(['ka', 'en']) lang?: string;
  /** Honeypot: a hidden field real visitors leave empty. */
  @IsOptional() @IsString() website?: string;
}

export class UpdateLeadDto {
  @IsOptional() @IsEnum(LeadStatus) status?: LeadStatus;
  @IsOptional() @IsString() @MaxLength(2000) notes?: string;
}
