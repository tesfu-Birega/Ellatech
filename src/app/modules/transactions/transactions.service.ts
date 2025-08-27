import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async create(data: any): Promise<Transaction> {
    const transaction = this.transactionRepository.create(data);
    const saved = await this.transactionRepository.save(transaction);
    return Array.isArray(saved) ? saved[0] : saved;
  }

  async findAll(
    query?: any,
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const { page = 1, limit = 10, userId, productId, type } = query || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.user', 'user')
      .leftJoinAndSelect('transaction.product', 'product')
      .orderBy('transaction.createdAt', 'DESC');

    if (userId) {
      queryBuilder.andWhere('transaction.userId = :userId', { userId });
    }

    if (productId) {
      queryBuilder.andWhere('transaction.productId = :productId', {
        productId,
      });
    }

    if (type) {
      queryBuilder.andWhere('transaction.type = :type', { type });
    }

    const [transactions, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { transactions, total };
  }

  async logUserCreated(
    userId: string,
    description: string,
  ): Promise<Transaction> {
    return await this.create({
      type: TransactionType.USER_CREATED,
      userId,
      description,
    });
  }

  async logProductCreated(
    userId: string,
    productId: string,
    description: string,
  ): Promise<Transaction> {
    return await this.create({
      type: TransactionType.PRODUCT_CREATED,
      userId,
      productId,
      description,
    });
  }

  async logInventoryAdjustment(
    userId: string,
    productId: string,
    previousValue: number,
    newValue: number,
    description: string,
  ): Promise<Transaction> {
    return await this.create({
      type: TransactionType.INVENTORY_ADJUSTMENT,
      userId,
      productId,
      previousValue,
      newValue,
      amount: newValue - previousValue,
      description,
    });
  }

  async findByProductId(productId: string): Promise<Transaction[]> {
    return await this.transactionRepository.find({
      where: { productId },
      relations: ['user', 'product'],
      order: { createdAt: 'DESC' },
    });
  }
}
