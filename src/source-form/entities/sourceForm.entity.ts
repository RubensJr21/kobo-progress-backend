import { User } from '@shared/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';

@Entity()
export class SourceForm {
  @PrimaryColumn()
  id: string;

  @Column()
  link: string;

  @ManyToOne(() => User)
  send_by: User;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
