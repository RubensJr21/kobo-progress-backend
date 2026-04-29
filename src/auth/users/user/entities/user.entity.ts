import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { Column, Entity, PrimaryColumn, TableInheritance } from 'typeorm';

@Entity('users')
@TableInheritance({
  column: {
    type: 'enum',
    name: 'role',
    enum: UserRoles,
  },
})
export class User {
  @PrimaryColumn()
  code: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column()
  role: UserRoles;
}
