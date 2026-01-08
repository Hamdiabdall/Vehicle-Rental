import { IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateContractDto {
    @ApiProperty({ example: 'reservation-id-123' })
    @IsString()
    reservationId: string;

    @ApiProperty({ example: 10000 })
    @IsNumber()
    @Min(0)
    startMileage: number;

    @ApiProperty({ example: 'Good condition, no scratches' })
    @IsString()
    startVehicleState: string;

    @ApiProperty({ example: 500.0 })
    @IsNumber()
    @Min(0)
    depositAmount: number;
}
