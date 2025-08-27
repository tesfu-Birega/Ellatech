import { BaseModel } from '@root/src/database/base.model';
import { Column, Entity, OneToMany } from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';

@Entity()
export class User extends BaseModel {
  @Column({ length: 100, type: 'varchar' })
  name: string;

  @Column({ length: 100, type: 'varchar', unique: true })
  email: string;

  @Column({ length: 20, type: 'varchar', nullable: true })
  phoneNumber: string;

  @Column({ length: 20, type: 'varchar', default: 'active' })
  status: string;

  @OneToMany(() => Product, (product) => product.user)
  products: Product[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions: Transaction[];
}
