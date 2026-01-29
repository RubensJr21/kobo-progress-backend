import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { FamiliesModule } from './families/families.module';
import { AppConfigModule } from './shared/app-config/app-config.module';
import { UsersModule } from './shared/users/users.module';
import { SourceFormModule } from './source-form/source-form.module';

export const dbName = 'db.sqlite';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: dbName,
      entities: [__dirname + '/**/*.entity.{ts,js}'],
      synchronize: true,
      dropSchema: true,
      // logging: true,
    }),
    UsersModule,
    FamiliesModule,
    AppConfigModule,
    AuthModule,
    SourceFormModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
