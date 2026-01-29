import { AuthModule } from '@auth/auth.module';
import { FamiliesModule } from '@families/families.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from '@shared/app-config/app-config.module';
import { UsersModule } from '@shared/users/users.module';
import path from 'node:path';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';

export const dbName = ':memory:';
@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: dbName,
      entities: [path.normalize(__dirname + '/../**/*.entity.{ts,js}')],
      synchronize: true,
      dropSchema: true,
      // logging: true,
    }),
    UsersModule,
    FamiliesModule,
    AppConfigModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppTestModule {}
