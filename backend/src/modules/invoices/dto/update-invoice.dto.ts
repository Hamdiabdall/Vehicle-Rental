import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInvoiceDto {
    @ApiProperty({ enum: ['PENDING', 'PAID'] })
    @IsOptional()
    @IsString()
    status?: any; // InvoiceStatus
}
