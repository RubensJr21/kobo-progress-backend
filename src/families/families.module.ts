import { AuthModule } from '@auth/auth.module';
import { AuthGuard } from '@auth/guards/auth.guard';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '@shared/users/users.module';
import { FamiliesAssignController } from './assign/families-assign.controller';
import { FamiliesAssignService } from './assign/families-assign.service';
import { FamilyAssignmentRequest } from './entities/assignment-request.entity';
import { FamilyAnalystAssignment } from './entities/family-analyst-assignment.entity';
import { Family } from './entities/family.entity';
import { FamiliesController } from './families.controller';
import { FamiliesService } from './families.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Family,
      FamilyAnalystAssignment,
      FamilyAssignmentRequest,
    ]),
    AuthModule,
    UsersModule,
  ],
  controllers: [FamiliesController, FamiliesAssignController],
  providers: [FamiliesService, FamiliesAssignService, AuthGuard],
})
export class FamiliesModule {}
