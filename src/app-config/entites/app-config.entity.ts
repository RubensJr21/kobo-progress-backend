import { User } from '@auth/users/user/entities/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity()
export class AppConfig {
  @PrimaryColumn()
  id: number;

  @Column()
  form_id: string;

  // 1. Campo da FK (sempre populado)
  @Column()
  who_change_form_code: User['code'];

  // 2. Relação ManyToOne (carregada com relations)
  @ManyToOne(() => User, (user) => user.code)
  @JoinColumn({ name: 'who_change_form_code' }) // Liga ao campo acima
  who_change_form: User;

  @Column({ type: 'timestamptz' })
  last_sync: Date;
}
