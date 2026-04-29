import { Analyst } from '@auth/users/analyst/analyst.entity';
import { Family } from '@families/entities/family.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';

@Entity()
export class SubmissionsForm {
  @PrimaryColumn()
  family_id: string;

  // Define the OneToOne relationship
  @OneToOne(() => Family, (family) => family.id, {
    cascade: true,
    nullable: false,
  })
  // Use the explicitly defined primary column as the join column
  @JoinColumn({ name: 'family_id' })
  family: Family;

  @Column({ type: 'timestamptz' })
  application_date: Date;

  @Column()
  municipality: string;

  @Column()
  localization: string;

  @Column()
  has_cadunico: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  cadunico_date: Date | null;

  @Column({ type: 'float' })
  pbf_value: number;

  @Column({ type: 'integer' })
  month_from_last_cadunico: number;

  @Column({ type: 'integer' })
  r1: number;

  @Column({ type: 'integer' })
  r2: number;

  @Column({ type: 'integer' })
  e1: number;

  @Column({ type: 'integer' })
  e2: number;

  @Column({ type: 'integer' })
  i1: number;

  @Column({ type: 'integer' })
  i2: number;

  @Column({ type: 'integer' })
  i3: number;

  @Column({ type: 'integer' })
  i4: number;

  @Column({ type: 'integer' })
  s1: number;

  @Column({ type: 'integer' })
  n1: number;

  @Column({ type: 'integer' })
  ipm_total: number;

  @Column({ type: 'timestamptz' })
  submission_date: Date;

  @Column()
  submited_by_analyst_code: string;

  // Define the OneToOne relationship
  @ManyToOne(() => Analyst, (analyst) => analyst.code, { nullable: false })
  // Use the explicitly defined primary column as the join column
  @JoinColumn({ name: 'submited_by_analyst_code' })
  submited_by: Analyst;
}
