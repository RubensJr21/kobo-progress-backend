import { IsString, Matches } from 'class-validator';

export class AssignAnalystToFamilyParamsDto {
  @IsString()
  @Matches(/^F[0-9]{9}$/, {
    message: 'id deve ser F seguido de 9 dígitos',
  })
  id: string;
}

export class AssignAnalystToFamilyBodyDto {
  @IsString()
  analyst_code: string;
}
