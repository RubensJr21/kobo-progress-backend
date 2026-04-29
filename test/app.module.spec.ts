import { AuthModule } from '@auth/auth.module';
import { UsersModule } from '@auth/users/users.module';
import { FamiliesModule } from '@families/families.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import path from 'node:path';
import { AppConfigModule } from '../src/app-config/app-config.module';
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
export class DEPRECATED_AppTestModule {}
