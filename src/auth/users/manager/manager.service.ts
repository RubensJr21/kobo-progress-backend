import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CryptoService } from '@shared/crypto.service';
import { Repository } from 'typeorm';
import { CreateManagerDto } from '../user/dto/create-user.dto';
import { Manager } from './manager.entity';

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(Manager)
    private readonly repoManager: Repository<Manager>,
    private readonly cryptoService: CryptoService,
  ) {}

  async create({ code, password, name }: CreateManagerDto) {
    const managerExists = await this.repoManager.findOneBy({ code });
    if (managerExists) {
      throw new BadRequestException('User code already used!');
    }

    const passwordEncryted = await this.cryptoService.passwordEncrypt(password);

    const createdManager = this.repoManager.create({
      code,
      name,
      password: passwordEncryted,
    });
    await this.repoManager.save(createdManager);
  }

  async findOneByCode(code: Manager['code']) {
    return await this.repoManager.findOneBy({ code });
  }
}
