import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryColumn()
  code: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ type: 'simple-enum', enum: UserRoles })
  role: UserRoles;
}
