import { IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdjustProductDto {
  @ApiProperty({
    description:
      'Amount to adjust inventory by (positive for increase, negative for decrease)',
    example: 10,
  })
  @IsNumber()
  adjustment: number;

  @ApiProperty({
    description: 'Reason for adjustment',
    example: 'Stock replenishment',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
