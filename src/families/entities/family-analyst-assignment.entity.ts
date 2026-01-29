import { User } from '@shared/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Family } from './family.entity';

@Entity('family_assigment_analyst')
export class FamilyAnalystAssignment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Family, { nullable: false })
  family: Family;

  @ManyToOne(() => User, { nullable: true })
  analyst: User;

  @ManyToOne(() => User, { nullable: true })
  assigned_by: User;

  @CreateDateColumn({ name: 'assigned_at', nullable: false })
  assigned_at: Date;

  @Column({
    type: 'datetime',
    name: 'unassigned_at',
    nullable: true,
    default: () => null,
  })
  unassigned_at: Date | null;
}
