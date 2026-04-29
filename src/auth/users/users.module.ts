import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoService } from '@shared/crypto.service';
import { Admin } from './admin/admin.entity';
import { AdminService } from './admin/admin.service';
import { Analyst } from './analyst/analyst.entity';
import { AnalystService } from './analyst/analyst.service';
import { Manager } from './manager/manager.entity';
import { ManagerService } from './manager/manager.service';
import { User } from './user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Admin, Manager, Analyst])],
  providers: [CryptoService, AdminService, ManagerService, AnalystService],
  exports: [AdminService, ManagerService, AnalystService],
})
export class UsersModule {}
