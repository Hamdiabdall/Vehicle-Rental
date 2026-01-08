import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { StatisticsService } from './statistics.service';
import { DateRangeDto } from './dto/date-range.dto';

@ApiTags('statistics')
@Controller('statistics')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) { }

  @Get('overview')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Get overview statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async overview(@Query() range: DateRangeDto) {
    return this.statisticsService.overview({
      startDate: range.startDate ? new Date(range.startDate) : undefined,
      endDate: range.endDate ? new Date(range.endDate) : undefined,
    });
  }

  @Get('daily-rentals')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Get daily rental counts' })
  async dailyRentals(@Query() range: DateRangeDto) {
    return this.statisticsService.dailyRentals({
      startDate: range.startDate ? new Date(range.startDate) : undefined,
      endDate: range.endDate ? new Date(range.endDate) : undefined,
    });
  }

  @Get('revenue')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get revenue over time (Admin only)' })
  async revenueOverTime(@Query() range: DateRangeDto) {
    return this.statisticsService.revenueOverTime({
      startDate: range.startDate ? new Date(range.startDate) : undefined,
      endDate: range.endDate ? new Date(range.endDate) : undefined,
    });
  }

  @Get('popular-vehicles')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Get most popular vehicles' })
  async popularVehicles() {
    return this.statisticsService.popularVehicles();
  }

  @Get('vehicle-utilization')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Get vehicle utilization by status' })
  async vehicleUtilization() {
    return this.statisticsService.vehicleUtilization();
  }

  @Get('my-stats')
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Get current user statistics' })
  async myStats(@Request() req) {
    return this.statisticsService.clientStats(req.user.id);
  }
}
