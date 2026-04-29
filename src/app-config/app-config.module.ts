import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigService, ConfigSchema } from './app-config.service';
import { AppConfig } from './entites/app-config.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: ConfigSchema,
    }),
    TypeOrmModule.forFeature([AppConfig]),
  ],
  providers: [AppConfigService],
  exports: [AppConfigService, TypeOrmModule],
})
export class AppConfigModule {}
