import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { Transaction } from './entities/transaction.entity';

@Controller('transactions')
@ApiTags('Transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions with pagination and filtering' })
  @ApiResponse({ status: 200, description: 'List of transactions' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiQuery({ name: 'productId', required: false, type: String, description: 'Filter by product ID' })
  @ApiQuery({ name: 'type', required: false, enum: ['INVENTORY_ADJUSTMENT', 'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'USER_CREATED'], description: 'Filter by transaction type' })
  findAll(@Query() query: TransactionQueryDto) {
    return this.transactionsService.findAll(query);
  }
}
