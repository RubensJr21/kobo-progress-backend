import { AuthModule } from '@auth/auth.module';
import { AuthGuard } from '@auth/guards/auth.guard';
import { Analyst } from '@auth/users/analyst/analyst.entity';
import { UsersModule } from '@auth/users/users.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FamiliesAssignController } from './assign/families-assign.controller';
import { FamiliesAssignService } from './assign/families-assign.service';
import { FamilyAssignmentRequest } from './entities/assignment-request.entity';
import { Family } from './entities/family.entity';
import { FamiliesController } from './families.controller';
import { FamiliesService } from './families.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Family, Analyst, FamilyAssignmentRequest]),
    AuthModule,
    UsersModule,
  ],
  controllers: [FamiliesController, FamiliesAssignController],
  providers: [FamiliesService, FamiliesAssignService, AuthGuard],
})
export class FamiliesModule {}
