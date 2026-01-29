import { LoggedUser } from '@auth/dto/playload.dto';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { User } from '@shared/users/entities/user.entity';
import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { UsersService } from '@shared/users/users.service';
import { DataSource, IsNull, Repository } from 'typeorm';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { FamilyAnalystAssignment } from './entities/family-analyst-assignment.entity';
import { Family } from './entities/family.entity';

const SUPER_USERS = [UserRoles.ADMIN, UserRoles.MANAGER];

@Injectable()
export class FamiliesService {
  constructor(
    @InjectRepository(FamilyAnalystAssignment)
    private readonly assignmentRepository: Repository<FamilyAnalystAssignment>,
    @InjectRepository(Family)
    private readonly familyRepository: Repository<Family>,
    private readonly userService: UsersService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(createFamilyDto: CreateFamilyDto) {
    await this.dataSource.transaction(async (manager) => {
      const repoFamily = manager.getRepository(Family);
      const family = repoFamily.create(createFamilyDto);
      const familyStored = await repoFamily.save(family);
      const repoAssignment = manager.getRepository(FamilyAnalystAssignment);
      const assignment = repoAssignment.create({
        family: familyStored,
      });
      await repoAssignment.save(assignment);
    });
  }

  async findAll(user: LoggedUser) {
    if (SUPER_USERS.includes(user.role)) {
      return this.familyRepository.find();
    }
    return await this.findAllOfAnalyst(user.code);
  }

  private async findAllOfAnalyst(analystCode: string) {
    return await this.familyRepository
      .createQueryBuilder('family')
      .innerJoin(
        'family.analystAssignments',
        'faa',
        'faa.unassigned_at IS NULL',
      )
      .innerJoin('faa.analyst', 'user')
      .where('user.analystCode = :analystCode', { analystCode })
      .getMany();
  }

  async findOne(id: string, user: LoggedUser) {
    const currentAssignment = await this.assignmentRepository.findOne({
      where: {
        family: { id },
        unassigned_at: IsNull(),
      },
      relations: {
        analyst: true,
        family: true,
      },
    });

    if (!currentAssignment || !currentAssignment.family) {
      throw new NotFoundException('Family not found');
    }

    if (SUPER_USERS.includes(user.role)) {
      return currentAssignment.family;
    }

    if (currentAssignment.analyst.code !== user.code) {
      throw new ForbiddenException(
        'This family does not belong to the current analyst.',
      );
    }

    return currentAssignment.family;
  }

  async update(id: string, updateFamilyDto: UpdateFamilyDto, user: LoggedUser) {
    const super_users_flow = async (family: Family) => {
      this.familyRepository.merge(family, updateFamilyDto);
      return await this.familyRepository.save(family);
    };

    const standard_users_flow = async (
      current_analyst: User,
      family: Family,
    ) => {
      if (current_analyst.code !== user.code) {
        throw new ForbiddenException(
          'This family does not belong to the current analyst.',
        );
      }

      this.familyRepository.merge(family, updateFamilyDto);
      return await this.familyRepository.save(family);
    };

    const currentAssignment = await this.assignmentRepository.findOne({
      where: {
        family: { id },
        unassigned_at: IsNull(),
      },
      relations: {
        analyst: true,
        family: true,
      },
    });

    if (!currentAssignment || currentAssignment.family) {
      throw new NotFoundException('Family not found');
    }

    if (SUPER_USERS.includes(user.role)) {
      return await super_users_flow(currentAssignment.family);
    }

    return await standard_users_flow(
      currentAssignment.analyst,
      currentAssignment.family,
    );
  }

  async remove(id: string, user: LoggedUser) {
    const currentAssignment = await this.assignmentRepository.findOne({
      where: {
        family: { id },
        unassigned_at: IsNull(),
      },
      relations: {
        analyst: true,
        family: true,
      },
    });

    if (!currentAssignment || !currentAssignment.family) {
      throw new NotFoundException('Family not found');
    }

    if (SUPER_USERS.includes(user.role)) {
      return this.familyRepository.remove(currentAssignment.family);
    }

    if (currentAssignment.analyst.code !== user.code) {
      throw new ForbiddenException(
        'This family does not belong to the current analyst.',
      );
    }

    return this.familyRepository.remove(currentAssignment.family);
  }
}
