import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CryptoService } from '@shared/crypto.service';
import { Repository } from 'typeorm';
import { CreateAnalystDto } from '../user/dto/create-user.dto';
import { Analyst } from './analyst.entity';

@Injectable()
export class AnalystService {
  constructor(
    @InjectRepository(Analyst)
    private readonly repoAnalyst: Repository<Analyst>,
    private readonly cryptoService: CryptoService,
  ) {}

  async create({ code, password, name }: CreateAnalystDto) {
    const analystExists = await this.repoAnalyst.findOneBy({ code });
    if (analystExists) {
      throw new BadRequestException('User code already used!');
    }

    const passwordEncryted = await this.cryptoService.passwordEncrypt(password);

    const createdAnalyst = this.repoAnalyst.create({
      code,
      name,
      password: passwordEncryted,
    });
    await this.repoAnalyst.save(createdAnalyst);
  }

  async findAll() {
    return await this.repoAnalyst.find({
      select: {
        code: true,
        name: true,
      },
    });
  }
}
