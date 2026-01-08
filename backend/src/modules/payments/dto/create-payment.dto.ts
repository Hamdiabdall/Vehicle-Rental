
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty()
  @IsString()
  reservationId: string;

  @ApiProperty({ description: 'e.g. cash, card, check' })
  @IsString()
  method: string;

  @ApiPropertyOptional({ description: 'Admin/Employee only. If omitted, defaults to reservation totalPrice.' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
