import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseModel } from '../../../../database/base.model';
import { User } from '../../users/entities/user.entity';

@Entity()
export class Product extends BaseModel {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column({ nullable: true })
  pictureUrl: string;

  @Column()
  category: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ default: 0 })
  inventory: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;
}
