import { IsString, IsNumber, IsOptional, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'Product name', example: 'iPhone 15' })
  @IsString()
  @Length(2, 100)
  name: string;

  @ApiProperty({
    description: 'Product description',
    example: 'Latest iPhone model',
  })
  @IsString()
  @Length(10, 500)
  description: string;

  @ApiProperty({
    description: 'Product image URL',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  pictureUrl?: string;

  @ApiProperty({ description: 'Product category', example: 'Electronics' })
  @IsString()
  @Length(2, 50)
  category: string;

  @ApiProperty({ description: 'Product price', example: 999.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'User ID who created the product' })
  @IsString()
  userId: string;
}
