import { User } from '@auth/users/user/entities/user.entity';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { ChildEntity } from 'typeorm';

@ChildEntity(UserRoles.ADMIN)
export class Admin extends User {}
