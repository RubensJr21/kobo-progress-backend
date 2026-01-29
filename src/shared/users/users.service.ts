import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async create(userDTO: CreateUserDto) {
    const user = this.repository.create(userDTO);
    await this.repository.save(user);
  }

  async findOneByCode(code: User['code']) {
    return await this.repository.findOneBy({ code });
  }
}
