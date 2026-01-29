import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Joi from 'joi';

export const ConfigSchema = Joi.object({
  JwtSecret: Joi.string().required(),
});

interface AppConfig {
  JwtSecret: string;
}

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<AppConfig, true>) {}

  get JwtSecret(): string {
    return this.config.get<string>('JwtSecret');
  }
}
