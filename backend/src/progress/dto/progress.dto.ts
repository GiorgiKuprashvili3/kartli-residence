import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreateProgressDto {
  @Matches(/^\d{4}-\d{2}-01$/, { message: 'month must look like 2026-11-01' }) month: string;
  @IsInt() @Min(0) @Max(16) floorsBuilt: number;
  @IsInt() @Min(0) @Max(100) percent: number;
  @IsString() @MaxLength(160) titleKa: string;
  @IsString() @MaxLength(160) titleEn: string;
  @IsOptional() @IsString() photoUrl?: string;
}
