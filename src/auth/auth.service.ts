import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';
import { scrypt as _scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import { CreateUserDto } from '../shared/users/dto/create-user.dto';
import { UserRoles } from '../shared/users/enum/user-roles.enum';
import { UsersService } from '../shared/users/users.service';
import { Roles } from './decorators/roles.decorator';
import { PayloadDTO } from './dto/playload.dto';
import { SignInDto, SignInResponseDto } from './dto/sign-in.dto';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  async createUser({ code, password, name, role }: CreateUserDto) {
    const existingUser = await this.usersService.findOneByCode(code);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const salt = randomBytes(8).toString('hex');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    const saltAndHash = `${salt}.${hash.toString('hex')}`;

    await this.usersService.create({
      code,
      name,
      password: saltAndHash,
      role,
    });
  }

  async signin(signInDto: SignInDto) {
    const { code, password } = signInDto;
    const user = await this.usersService.findOneByCode(code);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const [salt, storedHash] = user.password.split('.');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    if (storedHash !== hash.toString('hex')) {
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
