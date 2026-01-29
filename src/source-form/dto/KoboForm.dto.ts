import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { KoboResultsDto } from './KoboResults.dto';

export class KoboResponseDto {
  @IsInt()
  count: number;

  @IsOptional()
  @IsString()
  next: string | null;

  @IsOptional()
  @IsString()
  previous: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KoboResultsDto)
  results: KoboResultsDto[];
}
