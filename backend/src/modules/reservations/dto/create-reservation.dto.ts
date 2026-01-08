
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateReservationDto {
  @ApiProperty()
  @IsString()
  vehicleId: string;

  @ApiProperty({ description: 'ISO date-time string' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'ISO date-time string' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pickupLocation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnLocation?: string;

  @ApiPropertyOptional({ description: 'Admin/Employee only' })
  @IsOptional()
  @IsString()
  userId?: string;
}
