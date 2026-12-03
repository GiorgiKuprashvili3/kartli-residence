import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { UnitStatus } from '../../common/enums';

export class UpdateParkingDto {
  @IsOptional() @IsEnum(UnitStatus) status?: UnitStatus;
  /** Admins only. */
  @IsOptional() @IsInt() @Min(0) price?: number;
}
