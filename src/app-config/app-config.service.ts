import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Joi from 'joi';

export const ConfigSchema = Joi.object({
  JWT_SECRET: Joi.string().required(),
  KOBO_TOKEN: Joi.string().required(),
  PG_PORT: Joi.number().required(),
  PG_USERNAME: Joi.string().required(),
  PG_PASSWORD: Joi.string().required(),
  PG_DATABASE: Joi.string().required(),
});

interface AppConfig {
  JWT_SECRET: string;
  KOBO_TOKEN: string;
  PG_PORT: number;
  PG_USERNAME: string;
  PG_PASSWORD: string;
  PG_DATABASE: string;
}

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  get JWT_SECRET(): string {
    return this.config.get<string>('JWT_SECRET');
  }

  get KOBO_TOKEN(): string {
    return this.config.get<string>('KOBO_TOKEN');
  }

  get PG_PORT(): number {
    return this.config.get<number>('PG_PORT');
  }
  get PG_USERNAME(): string {
    return this.config.get<string>('PG_USERNAME');
  }
  get PG_PASSWORD(): string {
    return this.config.get<string>('PG_PASSWORD');
  }
  get PG_DATABASE(): string {
    return this.config.get<string>('PG_DATABASE');
  }
}
