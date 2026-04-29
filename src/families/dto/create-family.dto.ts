import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';

export class FamilyDto {
  @IsString()
  @Matches(/^F[0-9]{9}$/, { message: 'id deve ser F seguido de 9 dígitos' })
  id: string;

  @IsString()
  head_name: string;

  @IsString()
  @IsOptional()
  assigned_to_analyst_code?: string;
}

export class CreateFamilyDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FamilyDto)
  families: FamilyDto[];
}
