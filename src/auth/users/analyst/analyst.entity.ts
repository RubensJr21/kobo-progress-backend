import { User } from '@auth/users/user/entities/user.entity';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { Family } from '@families/entities/family.entity';
import { ChildEntity, OneToMany } from 'typeorm';

@ChildEntity(UserRoles.ANALYST)
export class Analyst extends User {
  @OneToMany(() => Family, (family) => family.assigned_to)
  families: Family[];
}
