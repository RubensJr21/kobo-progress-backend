import { IsString, Matches } from 'class-validator';

export class CreateFamilyDto {
  @IsString()
  @Matches(/^F[0-9]{9}$/, { message: 'id deve ser F seguido de 9 dígitos' })
  id: string;

  @IsString()
  head_name: string;
}
