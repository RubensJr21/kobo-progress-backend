import { CreateUserDto } from '@auth/users/user/dto/create-user.dto';
import { Injectable } from '@nestjs/common';
import { scrypt as _scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

@Injectable()
export class CryptoService {
  async passwordEncrypt(
    password: CreateUserDto['password'],
    salt: string = randomBytes(8).toString('hex'),
  ) {
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    const saltAndHash = `${salt}.${hash.toString('hex')}`;
    return saltAndHash;
  }
}
