import { Type } from 'class-transformer';
import { IsString, IsNumber, IsBoolean, IsArray, IsOptional, Min, Max, IsUrl, IsISO8601 } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleImageDto } from './vehicle-image.dto';

export class CreateVehicleDto {
  @ApiProperty({ example: 'Toyota' })
  @IsString()
  brand: string;

  @ApiProperty({ example: 'Corolla' })
  @IsString()
  model: string;

  @ApiProperty({ example: 2023 })
  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty({ example: 'White' })
  @IsString()
  color: string;

  @ApiProperty({ example: 'ABC-123' })
  @IsString()
  licensePlate: string;

  @ApiProperty({ example: '1HGBH41JXMN109186' })
  @IsString()
  vin: string;

  @ApiProperty({ example: 45.99 })
  @IsNumber()
  @Min(0)
  pricePerDay: number;

  @ApiProperty({ example: 'Gasoline' })
  @IsString()
  fuelType: string;

  @ApiProperty({ example: 'Automatic' })
  @IsString()
  transmission: string;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(1)
  seats: number;

  @ApiProperty({ example: 'Economical and reliable sedan', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: ['GPS', 'Air Conditioning', 'Bluetooth'],
    required: false
  })
  @IsOptional()
  @IsArray()
  features?: any[];

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  mileage?: number;

  @ApiProperty({ enum: ['AVAILABLE', 'RESERVED', 'IN_USE', 'MAINTENANCE'], required: false })
  @IsOptional()
  @IsString() // Using string to avoid enum import issues if generated client is not ready, but ideally Enum
  status?: any; // strict typing 'VehicleStatus' requires import

  @ApiProperty({ type: [VehicleImageDto], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => VehicleImageDto)
  images?: VehicleImageDto[];
}