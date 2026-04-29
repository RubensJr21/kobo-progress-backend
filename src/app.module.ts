import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { AppConfigModule } from './app-config/app-config.module';
import { AppConfigService } from './app-config/app-config.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './auth/users/users.module';
import { FamiliesModule } from './families/families.module';
import { SourceFormModule } from './source-form/source-form.module';

export const dbName = 'db.sqlite';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (configService: AppConfigService) => ({
        type: 'postgres',
        port: configService.PG_PORT,
        username: configService.PG_USERNAME,
        password: configService.PG_PASSWORD,
        database: configService.PG_DATABASE,
        entities: [__dirname + '/**/*.entity.{ts,js}'],
        synchronize: true,
        dropSchema: true,
        // logging: true,
        import: ['typeorm-naming-strategies'], // Para imports
        namingStrategy: new SnakeNamingStrategy(),
      }),
    }),
    UsersModule,
    FamiliesModule,
    AuthModule,
    SourceFormModule,
    ScheduleModule.forRoot(),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
