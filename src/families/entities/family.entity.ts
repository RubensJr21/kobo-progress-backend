import { Analyst } from '@auth/users/analyst/analyst.entity';
import { Manager } from '@auth/users/manager/manager.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity()
export class Family {
  @PrimaryColumn()
  id: string;

  @Column()
  head_name: string;

  @Column({ nullable: true, type: 'varchar' })
  assigned_to_analyst_code: string | null;

  @ManyToOne(() => Analyst, (user) => user.code, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_to_analyst_code' })
  assigned_to: Analyst;

  @Column({ nullable: true, type: 'varchar' })
  assigned_by_manager_code: string | null;

  @ManyToOne(() => Manager, (user) => user.code, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_to_manager_code' })
  assigned_by: Manager;
}
