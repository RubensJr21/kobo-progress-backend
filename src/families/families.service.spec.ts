import { LoggedUser } from '@auth/dto/playload.dto';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { Family } from '@families/entities/family.entity';
import { FamiliesService } from '@families/families.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

describe('FamiliesService', () => {
  let service: FamiliesService;
  let mockFamilyRepository: Partial<Repository<Family>>;
  let mockDataSource: Partial<DataSource>;

  beforeEach(async () => {
    mockFamilyRepository = {
      find: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        getMany: jest.fn(),
      })) as unknown as Repository<Family>['createQueryBuilder'],
    };

    mockDataSource = {
      /* vazio por enquanto */
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FamiliesService,
        {
          provide: getRepositoryToken(Family),
          useValue: mockFamilyRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<FamiliesService>(FamiliesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all families from admin', async () => {
    const families = [
      {
        id: 'F250001234',
        head_name: 'João da Silva',
      },
      {
        id: 'F250005678',
        head_name: 'Maria de Souza',
      },
    ] as Family[];
    // Criar user
    const user: LoggedUser = {
      code: 'admin',
      name: 'admin',
      role: UserRoles.ADMIN,
    };

    // Configurar retorno do find
    (mockFamilyRepository.find as jest.Mock).mockResolvedValue(families);

    // Chamar findAll
    const result = await service.findAll(user);

    expect(result).toEqual(families);

    expect(mockFamilyRepository.find).toHaveBeenCalledTimes(1);
  });

  it('should return all families from specified analyst', async () => {
    const familiesOfAnalyst = [
      {
        id: 'F250001234',
        head_name: 'João da Silva',
      },
    ] as Family[];
    // Criar user
    const user: LoggedUser = {
      code: 'analystX',
      name: 'Analyst X',
      role: UserRoles.ANALYST,
    };

    jest
      .spyOn(service as any, 'findAllOfAnalyst' as any)
      .mockResolvedValue(familiesOfAnalyst);

    // Chamar findAll
    const result = await service.findAll(user);

    expect(result).toEqual(familiesOfAnalyst);
  });
});
