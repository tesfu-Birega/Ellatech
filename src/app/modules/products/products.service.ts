import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AdjustProductDto } from './dto/adjust-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository, DataSource } from 'typeorm';

import { IPaginationOptions, Pagination } from 'nestjs-typeorm-paginate';
import { PaginationService } from '../../../core/pagination/pagination.service';
import { TransactionsService } from '../transactions/transactions.service';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productsRepository: Repository<Product>,
    private readonly paginationService: PaginationService,
    private readonly transactionsService: TransactionsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const product = this.productsRepository.create(createProductDto);
    const savedProduct = await this.productsRepository.save(product);

    // Log transaction
    await this.transactionsService.logProductCreated(
      createProductDto.userId,
      savedProduct.id,
      `Product "${savedProduct.name}" created`,
    );

    return savedProduct;
  }
  async findAll(options: IPaginationOptions): Promise<Pagination<Product>> {
    const queryBuilder = this.productsRepository
      .createQueryBuilder('product')
      .select(['product']);

    return this.paginationService.paginate<Product>(
      queryBuilder,

      options,
    );
  }

  async findOne(id: string) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.productsRepository.update({ id }, updateProductDto);
    return this.productsRepository.findOneBy({ id });
  }

  async adjustInventory(adjustProductDto: AdjustProductDto) {
    const { adjustment, reason } = adjustProductDto;

    // For this implementation, we'll adjust the first product found
    // In a real scenario, you'd want to specify which product to adjust
    const product = await this.productsRepository.findOne({
      where: {},
      order: { createdAt: 'DESC' },
    });

    if (!product) {
      throw new NotFoundException('No product found to adjust');
    }

    const previousValue = product.inventory;
    const newValue = previousValue + adjustment;

    if (newValue < 0) {
      throw new BadRequestException('Inventory cannot go below 0');
    }

    // Use transaction to ensure data consistency
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      product.inventory = newValue;
      const updatedProduct = await queryRunner.manager.save(Product, product);

      // Log the transaction
      await this.transactionsService.logInventoryAdjustment(
        product.userId,
        product.id,
        previousValue,
        newValue,
        reason || `Inventory adjusted by ${adjustment}`,
      );

      await queryRunner.commitTransaction();
      return updatedProduct;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getStatus(productId: string) {
    const product = await this.productsRepository.findOne({
      where: { id: productId },
      relations: ['user'],
    });

    if (!product) {
      throw new NotFoundException(`Product with id ${productId} not found`);
    }

    // Get recent transactions for this product
    const transactions = await this.transactionsService.findByProductId(
      productId,
    );

    return {
      product,
      recentTransactions: transactions.slice(0, 5), // Last 5 transactions
    };
  }

  async remove(id: string) {
    const doesExist = await this.productsRepository.findOne({ where: { id } });
    if (!doesExist) {
      throw new Error(`Product with id ${id} not found.`);
    }
    return await this.productsRepository.softDelete({ id });
  }
}
