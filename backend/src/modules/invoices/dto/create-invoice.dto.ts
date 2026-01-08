import { IsString, IsNumber, IsOptional, Min, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInvoiceDto {
    @ApiProperty({ example: 'contract-id-123' })
    @IsString()
    contractId: string;

    @ApiProperty({ example: 450.0 })
    @IsNumber()
    @Min(0)
    amountHT: number;

    @ApiProperty({ example: 90.0 })
    @IsNumber()
    @Min(0)
    amountTVA: number;

    @ApiProperty({ example: 540.0 })
    @IsNumber()
    @Min(0)
    amountTTC: number;
}
