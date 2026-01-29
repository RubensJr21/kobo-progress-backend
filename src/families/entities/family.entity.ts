import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { FamilyAnalystAssignment } from './family-analyst-assignment.entity';

@Entity()
export class Family {
  @PrimaryColumn()
  id: string;

  @Column()
  head_name: string;

  @OneToMany(() => FamilyAnalystAssignment, (assignment) => assignment.family, {
    onDelete: 'SET NULL',
  })
  analystAssignments: FamilyAnalystAssignment[];
}
