import { Analyst } from '@auth/users/analyst/analyst.entity';
import { Manager } from '@auth/users/manager/manager.entity';
import { Status } from '@families/assign/status.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Family } from './family.entity';

@Entity('assignment_request')
export class FamilyAssignmentRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Family, { nullable: false })
  // @JoinColumn({ name: 'family_id' })
  family: Family;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.PENDING,
  })
  status: Status;

  @ManyToOne(() => Analyst, { nullable: false })
  requested_by: Analyst;

  @CreateDateColumn({ type: 'timestamptz' })
  requested_at: Date;

  @Column({ nullable: true, type: 'varchar' })
  responded_by_manager_code: Manager['code'] | null;

  @ManyToOne(() => Manager, { nullable: true })
  @JoinColumn({ name: 'reponded_by_manager_code' })
  responded_by: Manager;

  @UpdateDateColumn({
    type: 'timestamptz',
    nullable: true,
    default: null,
  })
  responded_at: Date | null;
}
