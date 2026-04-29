import { PayloadDTO } from '@auth/dto/playload.dto';
import { SignInDto, SignInResponseDto } from '@auth/dto/sign-in.dto';
import { User } from '@auth/users/user/entities/user.entity';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { CryptoService } from '@shared/crypto.service';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly cryptoService: CryptoService,
    @InjectRepository(User)
    private readonly repoUser: Repository<User>,
  ) {}

  async signin(signInDto: SignInDto) {
    const { code, password } = signInDto;
    const user = await this.repoUser.findOneBy({ code });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const [salt, storedHash] = user.password.split('.');

    const hash = (
      await this.cryptoService.passwordEncrypt(password, salt)
    ).split('.')[1];

    if (storedHash !== hash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const instanceUser = plainToInstance(SignInResponseDto, user);

    const payload: PayloadDTO = {
      sub: instanceUser.code,
      name: instanceUser.name,
      role: instanceUser.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
