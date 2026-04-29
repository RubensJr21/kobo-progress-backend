import { LoggedUser } from '@auth/dto/playload.dto';
import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { firstValueFrom } from 'rxjs';
import { DeepPartial, Repository } from 'typeorm';
import { AppConfigService } from '../app-config/app-config.service';
import { AppConfig } from '../app-config/entites/app-config.entity';
import { KoboResponseDto } from './dto/KoboForm.dto';
import { SubmissionsForm } from './entities/submissionsForm.entity';

// TODO: MUDAR PARA USAR NO ENV
const fields = [
  'group_DadosBasicos/Txt_IdFamilia',
  '_submission_time',
  '_submitted_by',
  'group_DadosBasicos/Dt_Coleta',
  'group_localizacao/municipio',
  'group_localizacao/geo_Localizacao',
  'group_ProgTransfRenda/bool_CadUnico',
  'group_ProgTransfRenda/dt_CadUnico',
  'group_ProgTransfRenda/integer_PBF',
  'meses_desde_CadUnico_R1',
  'R1',
  'R2',
  'E1',
  'E2',
  'I1',
  'I2',
  'I3',
  'I4',
  'S1',
  'N1',
  'IPM_total',
] as const;

const fields_param = JSON.stringify(fields, null, 0);
const fields_param_encoded = encodeURIComponent(fields_param);

const build_url = (form_id: string) => {
  // TODO: MUDAR PARA USAR NO ENV
  const base_url = 'https://kf.kobotoolbox.org/api/v2/assets';
  return `${base_url}/${form_id}/data/?fields=${fields_param_encoded}` as const;
};

function parseToDeepPartialSubmissionForm(
  submission: KoboResponseDto['results'][0],
): DeepPartial<SubmissionsForm> {
  return {
    family_id: submission['group_DadosBasicos/Txt_IdFamilia'],
    application_date: new Date(submission['group_DadosBasicos/Dt_Coleta']),
    municipality: submission['group_localizacao/municipio'],
    localization: submission['group_localizacao/geo_Localizacao'],
    has_cadunico: submission['group_ProgTransfRenda/bool_CadUnico'] == 'S',
    cadunico_date: submission['group_DadosBasicos/Dt_Coleta']
      ? new Date(submission['group_DadosBasicos/Dt_Coleta'])
      : null,
    pbf_value: parseInt(submission['group_ProgTransfRenda/integer_PBF']),
    month_from_last_cadunico: parseInt(submission.meses_desde_CadUnico_R1),
    r1: parseInt(submission.R1),
    r2: parseInt(submission.R2),
    e1: parseInt(submission.E1),
    e2: parseInt(submission.E2),
    i1: parseInt(submission.I1),
    i2: parseInt(submission.I2),
    i3: parseInt(submission.I3),
    i4: parseInt(submission.I4),
    s1: parseInt(submission.S1),
    n1: parseInt(submission.N1),
    ipm_total: parseInt(submission.IPM_total),
    submission_date: new Date(submission._submission_time),
    submited_by_analyst_code: submission._submitted_by,
  };
}

@Injectable()
export class SourceFormService {
  private readonly logger = new Logger(SourceFormService.name);

  constructor(
    @InjectRepository(AppConfig)
    private readonly repoAppConfig: Repository<AppConfig>,
    @InjectRepository(SubmissionsForm)
    private readonly repoSubmissionsForm: Repository<SubmissionsForm>,
    private readonly httpService: HttpService,
    private readonly appConfigService: AppConfigService,
  ) {}

  private async validateKoboResponse(data: unknown): Promise<KoboResponseDto> {
    const dto = plainToInstance(KoboResponseDto, data);
    const errors = await validate(dto, { whitelist: true });

    if (errors.length > 0) {
      console.log(errors[0]);
      throw new BadRequestException(
        'The provided form id does not match the expected Kobo data format.',
      );
    }

    return dto;
  }

  async registerFormId(new_id: string, user: LoggedUser) {
    const app_config = this.repoAppConfig.create({
      id: 1,
      form_id: new_id,
      who_change_form_code: user.code,
      last_sync: new Date(),
    });

    return await this.repoAppConfig.save(app_config);
  }

  // Mover para um CronJob que roda a cada X minutos
  async syncCurrentForm() {
    const current = await this.repoAppConfig.findOneBy({ id: 1 });

    if (!current) {
      throw new NotFoundException(
        'No form id has been found. Register form id in /source-form [POST]',
      );
    }

    const endpoint = build_url(current.form_id);

    // 1. Verificar se o link responde
    const response = await firstValueFrom(
      this.httpService.get(endpoint, {
        timeout: 5000,
        headers: {
          Authorization: `Token ${this.appConfigService.KOBO_TOKEN}`,
        },
      }),
    );

    if (response.status != 200) {
      throw new BadRequestException(
        `An error occurred! (code: ${response.status}, status: ${response.statusText})`,
      );
    }

    // 2. Verificar se devolve o que você quer
    // Aqui você coloca a regra específica do KoboToolbox / API
    const form_data = await this.validateKoboResponse(response.data);

    const submissions = form_data.results.map(parseToDeepPartialSubmissionForm);

    const createdSub = this.repoSubmissionsForm.create(submissions);

    await this.repoSubmissionsForm.save(createdSub);

    // Posteriormente vou atualizar os valores
    // Minha ideia é de alguma forma fazer um diff dos dados
    // Obter dados que já estão registrados
    // Obter dados do último formulário cadastrado
    // Comparar para verificar se algum registro deve ser removido
    // Comparar e caso algum detalhe tenha mudado, remove toda a linha e adiciona registro com dados atualizados

    // Recuperar ids registrados no kobo
    // Verificar quais não estão nesse novo, se encontrar remove
    // Para aqueles que ainda estão em ambos
    //  1ª ideia: remover registro antigo e inserir o novo 1 a um
    //  2º ideia: fazer updates em lotes (batchs)

    // SELECT

    return createdSub;
  }

  // @Cron(CronExpression.EVERY_30_SECONDS)
  // testSyncCurrentForm() {
  //   this.logger.debug(
  //     'Atualizando registros do banco de dados (a cada 30 segundos)...',
  //   );
  // }
}
