import { LoggedUser } from '@auth/dto/playload.dto';
import { FamilyAssignmentRequest } from '@families/entities/assignment-request.entity';
import { FamilyAnalystAssignment } from '@families/entities/family-analyst-assignment.entity';
import { Family } from '@families/entities/family.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { UsersService } from '@shared/users/users.service';
import { DataSource, IsNull, Repository } from 'typeorm';
import { Status } from './status.enum';

@Injectable()
export class FamiliesAssignService {
  constructor(
    @InjectRepository(FamilyAnalystAssignment)
    private readonly assignmentRepository: Repository<FamilyAnalystAssignment>,
    @InjectRepository(Family)
    private readonly familyRepository: Repository<Family>,
    @InjectRepository(FamilyAssignmentRequest)
    private readonly familyAssignmentRequestRepository: Repository<FamilyAssignmentRequest>,
    private readonly userService: UsersService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async assignAnalyst(familyId: string, analystCode: string, user: LoggedUser) {
    const family = await this.familyRepository.findOne({
      where: { id: familyId },
    });

    if (!family) {
      throw new NotFoundException('The provided family id not found!');
    }

    const analyst = await this.userService.findOneByCode(analystCode);

    if (!analyst) {
      throw new NotFoundException('The provided analyst id not found!');
    }

    if (analyst.role !== UserRoles.ANALYST) {
      throw new BadRequestException(
        'The provided analyst_code does not belong to an analyst.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(FamilyAnalystAssignment);

      const current_assignment = await repo.findOne({
        where: {
          family,
          unassigned_at: IsNull(),
        },
        relations: {
          analyst: true,
        },
        select: {
          analyst: {
            code: true,
          },
        },
      });

      if (current_assignment) {
        if (current_assignment.analyst.code !== analyst.code) {
          throw new ConflictException(
            'The analyst is already tracking this family.',
          );
        }
        const updated_assignment = repo.merge(current_assignment, {
          unassigned_at: new Date(),
        });
        await repo.save(updated_assignment);
      }

      const assignment = repo.create({
        family: family,
        analyst: analyst,
        assigned_by: user,
        assigned_at: new Date(),
      });
      await repo.save([assignment]);
    });
  }

  async requestAssign(familyId: string, user: LoggedUser) {
    const family = await this.familyRepository.findOne({
      where: { id: familyId },
    });

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    const current_assignment =
      await this.familyAssignmentRequestRepository.findOne({
        where: {
          family: { id: familyId },
          status: Status.PENDING,
        },
      });

    if (current_assignment) {
      throw new ConflictException(
        'There is already a pending assignment request for this family.',
      );
    }

    const request = this.familyAssignmentRequestRepository.create({
      family: family,
      requested_by: user,
      requested_at: new Date(),
    });

    return await this.familyAssignmentRequestRepository.save(request);
  }

  private async updateRequestStatus(
    repo: Repository<FamilyAssignmentRequest>,
    requestId: number,
    user: LoggedUser,
    status: Status,
  ) {
    const request = await repo.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Assignment request not found');
    }

    repo.merge(request, {
      status,
      responded_at: new Date(),
      responded_by: user,
    });

    await this.familyAssignmentRequestRepository.save(request);
  }

  private async approveRequestFlow(
    repo: Repository<FamilyAnalystAssignment>,
    requestId: number,
    user: LoggedUser,
  ) {
    const request = await this.familyAssignmentRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Assignment request not found');
    }

    // verificar se já existe uma atribuição ativa para a família
    const current_assignment = await repo.findOne({
      where: {
        family: request.family,
        unassigned_at: IsNull(),
      },
    });
    if (current_assignment) {
      const updated_assignment = repo.merge(current_assignment, {
        unassigned_at: new Date(),
      });
      await repo.save(updated_assignment);
    }

    // Faz atribuição da família ao analista que fez a solicitação
    const assignment = repo.create({
      family: request.family,
      analyst: request.requested_by,
      assigned_by: user,
      assigned_at: new Date(),
    });
    await repo.save(assignment);
  }

  private async processAssignmentRequest(
    requestId: number,
    user: LoggedUser,
    status: Status,
  ) {
    await this.dataSource.transaction(async (manager) => {
      if (status === Status.APPROVED) {
        // se o status for aprovado, criar a associação entre família e analista
        const repoAssignment = manager.getRepository(FamilyAnalystAssignment);
        await this.approveRequestFlow(repoAssignment, requestId, user);
      }
      const repoRequest = manager.getRepository(FamilyAssignmentRequest);
      await this.updateRequestStatus(repoRequest, requestId, user, status);
    });
  }

  async approveAssignmentRequest(requestId: number, user: LoggedUser) {
    return await this.processAssignmentRequest(
      requestId,
      user,
      Status.APPROVED,
    );
  }

  async rejectAssignmentRequest(requestId: number, user: LoggedUser) {
    return await this.processAssignmentRequest(
      requestId,
      user,
      Status.REJECTED,
    );
  }
}
