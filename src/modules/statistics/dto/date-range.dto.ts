import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class DateRangeDto {
  @ApiProperty({ required: false, description: 'ISO date-time string' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ required: false, description: 'ISO date-time string' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
