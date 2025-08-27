import { Global, Module } from '@nestjs/common';
import { ProductsModule } from './modules/products/products.module';
import { UsersModule } from './modules/users/users.module';
import { TransactionsModule } from './modules/transactions/transactions.module';

@Global()
@Module({
  imports: [ProductsModule, UsersModule, TransactionsModule],
})
export class CoreModule {}
