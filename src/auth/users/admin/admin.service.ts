import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CryptoService } from '@shared/crypto.service';
import { Repository } from 'typeorm';
import { CreateAdminDto } from '../user/dto/create-user.dto';
import { Admin } from './admin.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly repoAdmin: Repository<Admin>,
    private readonly cryptoService: CryptoService,
  ) {}

  async create({ code, password, name }: CreateAdminDto) {
    const adminExists = await this.repoAdmin.findOneBy({ code });
    if (adminExists) {
      throw new BadRequestException('User code already used!');
    }

    const passwordEncryted = await this.cryptoService.passwordEncrypt(password);

    const createdAdmin = this.repoAdmin.create({
      code,
      name,
      password: passwordEncryted,
    });
    await this.repoAdmin.save(createdAdmin);
  }
}
