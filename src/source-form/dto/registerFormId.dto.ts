import { IsString, Matches } from 'class-validator';

export class RegisterFormIdDto {
  @IsString()
  @Matches(/^[0-9A-z]{22}$/, {
    message:
      'O id do forms precisa ser um alpha numérico com 22 caractéres. Ex: aBCDEFgHi1JKlMn2PqRs3t',
  })
  new_id: string;
}
