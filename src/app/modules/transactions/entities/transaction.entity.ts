import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseModel } from '../../../../database/base.model';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';

export enum TransactionType {
  INVENTORY_ADJUSTMENT = 'INVENTORY_ADJUSTMENT',
  PRODUCT_CREATED = 'PRODUCT_CREATED',
  PRODUCT_UPDATED = 'PRODUCT_UPDATED',
  USER_CREATED = 'USER_CREATED',
}

@Entity()
export class Transaction extends BaseModel {
  @Column({
    type: 'enum',
    enum: TransactionType,
    default: TransactionType.INVENTORY_ADJUSTMENT,
  })
  type: TransactionType;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  amount: number;

  @Column({ type: 'int', nullable: true })
  previousValue: number;

  @Column({ type: 'int', nullable: true })
  newValue: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ nullable: true })
  productId: string;
}
