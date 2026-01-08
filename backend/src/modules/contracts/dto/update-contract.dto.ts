import { IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ContractStatus } from '@prisma/client';

export class UpdateContractDto {
    @ApiProperty({ example: 10500, required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    returnMileage?: number;

    @ApiProperty({ example: 'Minor scratch on bumper', required: false })
    @IsOptional()
    @IsString()
    returnVehicleState?: string;

    @ApiProperty({ example: 500.0, required: false })
    @IsOptional()
    @IsNumber()
    @Min(0)
    refundAmount?: number;

    @ApiProperty({ enum: ['ACTIVE', 'CLOSED'], required: false })
    @IsOptional()
    @IsString()
    status?: any; // Use string temporarily if Enum import issues, otherwise ContractStatus
}
