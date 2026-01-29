import { IsInt, IsObject, IsOptional, IsString } from 'class-validator';

export class KoboResultsDto {
  @IsInt()
  _id: number;

  @IsString()
  'group_DadosBasicos/Txt_IdFamilia': string;

  @IsString()
  'group_DadosBasicos/Dt_Coleta': string;

  @IsString()
  'group_DadosBasicos/group_localizacao/municipio': string;

  @IsString()
  'group_DadosBasicos/group_localizacao/geo_Localizacao': string;

  @IsString()
  'group_ProgTransfRenda/bool_CadUnico': string;

  @IsString()
  'group_ProgTransfRenda/dt_CadUnico': string;

  @IsString()
  'group_ProgTransfRenda/integer_PBF': string;

  @IsString()
  meses_desde_CadUnico_R1: string;

  @IsString()
  R1: string;

  @IsString()
  R2: string;

  @IsString()
  E1: string;

  @IsString()
  E2: string;

  @IsString()
  I1: string;

  @IsString()
  I2: string;

  @IsString()
  I3: string;

  @IsString()
  I4: string;

  @IsString()
  S1: string;

  @IsString()
  N1: string;

  @IsString()
  IPM_total: string;

  @IsString()
  _uuid: string;

  @IsString()
  _submission_time: string;

  @IsString()
  _submitted_by: string;

  @IsString()
  'meta/rootUuid': string;

  @IsObject()
  @IsOptional()
  _validation_status?: Record<string, unknown>;
}
