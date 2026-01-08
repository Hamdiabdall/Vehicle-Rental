import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInsuranceDto {
    @ApiProperty({ example: 'vehicle-id-123' })
    @IsString()
    vehicleId: string;

    @ApiProperty({ example: 'Comprehensive' })
    @IsString()
    type: string;

    @ApiProperty({ example: 'POL-123456789' })
    @IsString()
    policyNumber: string;

    @ApiProperty({ example: '2026-01-01T00:00:00Z' })
    @IsDateString()
    startDate: string;

    @ApiProperty({ example: '2027-01-01T00:00:00Z' })
    @IsDateString()
    endDate: string;

    @ApiProperty({ example: 1200.0 })
    @IsNumber()
    @Min(0)
    amount: number;

    @ApiProperty({ example: 'Allianz' })
    @IsString()
    company: string;
}
