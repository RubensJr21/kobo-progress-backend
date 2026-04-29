import { IsNotEmpty, IsString } from 'class-validator';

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

  // @IsString()
  // @IsIn(Object.values(UserRoles), { message: 'role must be a valid UserRole' })
  // role: UserRoles;
}

export class CreateAdminDto extends CreateUserDto {}
export class CreateAnalystDto extends CreateUserDto {}
export class CreateManagerDto extends CreateUserDto {}
