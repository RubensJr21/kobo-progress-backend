import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsIn(Object.values(UserRoles), { message: 'role must be a valid UserRole' })
  role: UserRoles;
}
