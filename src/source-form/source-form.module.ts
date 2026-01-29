import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from '@shared/app-config/app-config.module';
import { SourceForm } from './entities/sourceForm.entity';
import { SourceFormController } from './source-form.controller';
import { SourceFormService } from './source-form.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    TypeOrmModule.forFeature([SourceForm]),
    AppConfigModule,
  ],
  controllers: [SourceFormController],
  providers: [SourceFormService],
})
export class SourceFormModule {}
