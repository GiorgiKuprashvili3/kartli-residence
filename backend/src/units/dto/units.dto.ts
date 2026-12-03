import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { UnitStatus } from '../../common/enums';

export class QueryUnitsDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(16) floor?: number;
  @IsOptional() @IsEnum(UnitStatus) status?: UnitStatus;
  /** studio, 1, 2, 3 (bedrooms), penthouse or commercial */
  @IsOptional() @IsIn(['studio', '1', '2', '3', 'penthouse', 'commercial']) category?: string;
  @IsOptional() @IsIn(['S', 'N']) side?: 'S' | 'N';
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) maxPrice?: number;
  @IsOptional() @IsIn(['price', 'area', 'floor']) sort?: 'price' | 'area' | 'floor';
}

export class UpdateUnitDto {
  @IsOptional() @IsEnum(UnitStatus) status?: UnitStatus;
  /** Admins only. */
  @IsOptional() @IsInt() @Min(0) price?: number;
}

export class BulkPriceDto {
  @IsInt() @Min(1) @Max(16) fromFloor: number;
  @IsInt() @Min(1) @Max(16) toFloor: number;
  /** e.g. 5 = +5 %, -3 = -3 % */
  @IsNumber() @Min(-50) @Max(100) percent: number;
  @IsOptional() @IsBoolean() includeCommercial?: boolean;
}
