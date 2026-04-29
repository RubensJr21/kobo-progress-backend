import { LoggedUser } from '@auth/dto/playload.dto';
import { Analyst } from '@auth/users/analyst/analyst.entity';
import { Manager } from '@auth/users/manager/manager.entity';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { FamilyAssignmentRequest } from '@families/entities/assignment-request.entity';
import { Family } from '@families/entities/family.entity';
import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Status } from './status.enum';

@Injectable()
export class FamiliesAssignService {
  constructor(
    @InjectRepository(Family)
    private readonly repoFamily: Repository<Family>,
    @InjectRepository(FamilyAssignmentRequest)
    private readonly repoAssigmentRequest: Repository<FamilyAssignmentRequest>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  private async updateRequestStatus(
    repo: Repository<FamilyAssignmentRequest>,
    request: FamilyAssignmentRequest,
    user_code: LoggedUser['code'],
    status: Status,
  ) {
    if (request.status !== Status.PENDING) {
      throw new GoneException(
        `Request ${request.id} already ${request.status}!`,
      );
    }

    repo.merge(request, {
      status,
      responded_at: Date.now(),
      responded_by_manager_code: user_code,
    });

    await this.repoAssigmentRequest.save(request);
  }
  private async assignFamilyToAnalystFlow(
    repoFamily: Repository<Family>,
    family: Family,
    analyst: Analyst,
    manager: Manager,
  ) {
    repoFamily.merge(family, { assigned_to: analyst, assigned_by: manager });
    await repoFamily.save(family);
  }
  private async processAssignmentRequest(
    requestId: FamilyAssignmentRequest['id'],
    user: LoggedUser,
    status: Status,
  ) {
    await this.dataSource.transaction(async (entityManager) => {
      const repoRequest = entityManager.getRepository(FamilyAssignmentRequest);
      const request = await repoRequest.findOne({
        where: { id: requestId },
        relations: {
          family: true,
          requested_by: true,
        },
      });

      if (!request) {
        throw new NotFoundException('Assign request not found!');
      }

      if (status === Status.APPROVED) {
        // se o status for aprovado, criar a associação entre família e analista
        const repoFamily = entityManager.getRepository(Family);
        const repoManager = entityManager.getRepository(Manager);
        const managerLogged = await repoManager.findOneBy({ code: user.code });
        await this.assignFamilyToAnalystFlow(
          repoFamily,
          request.family,
          request.requested_by,
          // garanto que existe pois está logado
          managerLogged!,
        );
      }
      await this.updateRequestStatus(repoRequest, request, user.code, status);
    });
  }

  async assignAnalyst(familyId: string, analystCode: string, user: LoggedUser) {
    await this.dataSource.transaction(async (entityManager) => {
      const repoFamily = entityManager.getRepository(Family);
      const family = await repoFamily.findOneBy({ id: familyId });

      if (!family) {
        throw new NotFoundException('The provided family id not found!');
      }

      const repoAnalyst = entityManager.getRepository(Analyst);
      const analyst = await repoAnalyst.findOneBy({ code: analystCode });

      if (!analyst) {
        throw new NotFoundException('The provided analyst id not found!');
      }

      // TODO: Veririfcar se precisa mesmo de verificar
      if (analyst.role !== UserRoles.ANALYST) {
        throw new BadRequestException(
          'The provided analyst_code does not belong to an analyst.',
        );
      }

      const repoManager = entityManager.getRepository(Manager);
      const managerLogged = await repoManager.findOneBy({ code: user.code });

      await this.assignFamilyToAnalystFlow(
        repoFamily,
        family,
        analyst,
        // garanto que existe pois está logado
        managerLogged!,
      );
    });
  }

  async requestAssign(familyId: string, user: LoggedUser) {
    const family = await this.repoFamily.findOneBy({ id: familyId });

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    const current_assignment = await this.repoAssigmentRequest.findOneBy({
      family,
      status: Status.PENDING,
    });

    if (current_assignment) {
      throw new ConflictException(
        'There is already a pending assignment request for this family.',
      );
    }

    const request = this.repoAssigmentRequest.create({
      family: family,
      requested_by: user,
      requested_at: Date.now(),
    });

    return await this.repoAssigmentRequest.save(request);
  }

  // Atalho!
  async approveFlow(
    requestId: FamilyAssignmentRequest['id'],
    user: LoggedUser,
  ) {
    return await this.processAssignmentRequest(
      requestId,
      user,
      Status.APPROVED,
    );
  }

  // Atalho!
  async rejectFlow(requestId: FamilyAssignmentRequest['id'], user: LoggedUser) {
    return await this.processAssignmentRequest(
      requestId,
      user,
      Status.REJECTED,
    );
  }
}
