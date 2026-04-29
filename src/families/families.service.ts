import { LoggedUser } from '@auth/dto/playload.dto';
import { Analyst } from '@auth/users/analyst/analyst.entity';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { Family } from './entities/family.entity';

@Injectable()
export class FamiliesService {
  constructor(
    @InjectRepository(Family)
    private readonly repoFamily: Repository<Family>,
    @InjectRepository(Analyst)
    private readonly repoAnalyst: Repository<Analyst>,
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async create({ families }: CreateFamilyDto, manager: LoggedUser) {
    if (!families || families.length === 0) {
      throw new BadRequestException('At least one family must be provided.');
    }

    return this.dataSource.transaction(async (managerEntity) => {
      const repoFamilyTrans = managerEntity.getRepository(Family);
      const repoAnalystTrans = managerEntity.getRepository(Analyst);
      const createdFamilies: Family[] = [];

      for (const { id, head_name, assigned_to_analyst_code } of families) {
        const familyExists = await repoFamilyTrans.findOneBy({ id });

        if (familyExists) {
          throw new ConflictException(
            `Family ${familyExists.id} already registered!`,
          );
        }

        const family = repoFamilyTrans.create({
          id,
          head_name,
        });

        if (assigned_to_analyst_code) {
          const analyst = await repoAnalystTrans.findOneBy({
            code: assigned_to_analyst_code,
          });

          if (!analyst) {
            throw new UnprocessableEntityException(
              `Analyst ${assigned_to_analyst_code} not found!`,
            );
          }
          repoFamilyTrans.merge(family, {
            assigned_to: analyst,
            assigned_by_manager_code: manager.code,
          });
        }

        const savedFamily = await repoFamilyTrans.save(family);
        createdFamilies.push(savedFamily);
      }
      return createdFamilies;
    });
  }

  async findAll() {
    return this.repoFamily.find({
      relations: {
        assigned_to: true,
      },
    });
  }

  async findOne(id: Family['id']) {
    const family = await this.repoFamily.findOne({
      where: { id },
      relations: { assigned_to: true },
    });

    if (!family) {
      throw new NotFoundException('Family not found!');
    }

    return family;
  }

  async update(id: Family['id'], updateFamilyDto: UpdateFamilyDto) {
    const family = await this.findOne(id);
    this.repoFamily.merge(family, updateFamilyDto);
    return await this.repoFamily.save(family);
  }

  async remove(id: Family['id']) {
    const family = await this.findOne(id);
    return await this.repoFamily.remove(family);
  }

  async findAllOfAnalyst(analystCode: Analyst['code']) {
    return this.repoFamily.find({
      where: { assigned_to_analyst_code: analystCode },
    });
  }

  async findOneOfAnalyst(id: Family['id'], user_code: LoggedUser['code']) {
    const family = await this.findOne(id);

    if (family.assigned_to_analyst_code !== user_code) {
      throw new ForbiddenException(
        'This family exists, but does not belong to the current analyst.',
      );
    }
    return family;
  }

  async updateOfAnalyst(
    id: Family['id'],
    { head_name }: UpdateFamilyDto,
    user_code: LoggedUser['code'],
  ) {
    const family = await this.findOneOfAnalyst(id, user_code);
    this.repoFamily.merge(family, { head_name });
    return await this.repoFamily.save(family);
  }
}
