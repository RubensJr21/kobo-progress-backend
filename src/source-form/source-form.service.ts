import { LoggedUser } from '@auth/dto/playload.dto';
import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AxiosResponse } from 'axios';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { KoboResponseDto } from './dto/KoboForm.dto';
import { SourceForm } from './entities/sourceForm.entity';

const fields = [
  'group_DadosBasicos/Txt_IdFamilia',
  '_submission_time',
  '_submitted_by',
  'group_DadosBasicos/Dt_Coleta',
  'group_DadosBasicos/group_localizacao/municipio',
  'group_DadosBasicos/group_localizacao/geo_Localizacao',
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

@Injectable()
export class SourceFormService {
  constructor(
    @InjectRepository(SourceForm)
    private readonly sourceFormRepositoty: Repository<SourceForm>,
    private readonly httpService: HttpService,
  ) {}

  private async syncFormData(link_form: string) {
    // Minha ideia é de alguma forma fazer um diff dos dados
    // Obter dados que já estão registrados
    // Obter dados do último formulário cadastrado
    // Comparar para verificar se algum registro deve ser removido
    // Comparar e caso algum detalhe tenha mudado, remove toda a linha e adiciona registro com dados atualizados
    const url = `${link_form}?fields=${fields_param_encoded}`;
    return new Promise(() => url);
  }

  private async validateKoboResponse(data: unknown): Promise<KoboResponseDto> {
    const dto = plainToInstance(KoboResponseDto, data);
    const errors = await validate(dto, { whitelist: true });

    if (errors.length > 0) {
      throw new BadRequestException(
        'The provided form link does not match the expected Kobo data format.',
      );
    }

    return dto;
  }

  async registerFormLink(new_link: string, user: LoggedUser) {
    // 1. Verificar se o link responde
    let response: AxiosResponse<KoboResponseDto>;
    try {
      response = await firstValueFrom(
        this.httpService.get(new_link, {
          timeout: 5000,
        }),
      );
    } catch {
      throw new BadRequestException('The provided form link is not reachable.');
    }

    // 2. Verificar se devolve o que você quer
    // Aqui você coloca a regra específica do KoboToolbox / API
    await this.validateKoboResponse(response.data);

    const new_form = this.sourceFormRepositoty.create({
      created_at: new Date(),
      link: new_link,
      send_by: user,
    });

    const new_form_stored = await this.sourceFormRepositoty.save(new_form);

    await this.syncFormData(new_link);

    return new_form_stored;
  }

  async syncCurrentForm() {
    const current_link = await this.sourceFormRepositoty.findOne({
      order: {
        created_at: 'DESC',
      },
    });

    if (!current_link) {
      throw new NotFoundException('No form link has been found.');
    }

    await this.syncFormData(current_link.link);
  }
}
