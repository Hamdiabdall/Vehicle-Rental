import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMaintenanceDto {
    @ApiProperty({ example: 'vehicle-id-123' })
    @IsString()
    vehicleId: string;

    @ApiProperty({ example: '2026-02-01T10:00:00Z' })
    @IsDateString()
    date: string;

    @ApiProperty({ example: 'Oil Change' })
    @IsString()
    type: string;

    @ApiProperty({ example: 'Routine oil change and filter replacement' })
    @IsString()
    description: string;

    @ApiProperty({ example: 120.50 })
    @IsNumber()
    @Min(0)
    cost: number;

    @ApiProperty({ example: 'COMPLETED' })
    @IsString()
    status: string;

    @ApiProperty({ example: 15000 })
    @IsNumber()
    @Min(0)
    mileageAtMaintenance: number;
}
