import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';

import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { PaginationService } from '../../../core/pagination/pagination.service';
import { ProductsController } from './products.controller';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), TransactionsModule],
  controllers: [ProductsController],
  providers: [ProductsService, PaginationService],
})
export class ProductsModule {}
