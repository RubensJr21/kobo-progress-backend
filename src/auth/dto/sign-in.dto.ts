import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { Exclude, Expose } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

@Exclude()
export class SignInResponseDto {
  @Expose()
  code: string;

  @Expose()
  name: string;

  @Expose()
  role: UserRoles;
}
