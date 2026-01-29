import { Status } from '@families/assign/status.enum';
import { User } from '@shared/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Family } from './family.entity';

@Entity('assignment_request')
export class FamilyAssignmentRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Family)
  family: Family;

  @Column({
    type: 'simple-enum',
    enum: Status,
    default: Status.PENDING,
  })
  status: Status;

  @ManyToOne(() => User)
  requested_by: User;

  @CreateDateColumn({ name: 'requested_at' })
  requested_at: Date;

  @ManyToOne(() => User)
  responded_by: User;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({
    type: 'datetime',
    name: ' responded_at',
    nullable: true,
    default: null,
  })
  responded_at: Date | null;
}
