import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from '../app-config/app-config.module';
import { SubmissionsForm } from './entities/submissionsForm.entity';
import { SourceFormController } from './source-form.controller';
import { SourceFormService } from './source-form.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    TypeOrmModule.forFeature([SubmissionsForm]),
    AppConfigModule,
  ],
  controllers: [SourceFormController],
  providers: [SourceFormService],
})
export class SourceFormModule {}
