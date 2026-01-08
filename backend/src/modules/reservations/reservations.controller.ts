import { Body, Controller, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationFilterDto } from './dto/reservation-filter.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@ApiTags('reservations')
@Controller('reservations')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) { }

  @Get()
  @ApiOperation({ summary: 'Get reservations (Client: own, Admin/Employee: all)' })
  @ApiResponse({ status: 200, description: 'Reservations retrieved successfully' })
  async findAll(@Query() filters: ReservationFilterDto, @Request() req) {
    return this.reservationsService.findAll(filters, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get reservation by ID (Client: own only)' })
  @ApiResponse({ status: 200, description: 'Reservation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.reservationsService.findOne(id, req.user);
  }

  @Post()
  @ApiOperation({ summary: 'Create reservation (Client: for self, Admin/Employee: can specify userId)' })
  @ApiResponse({ status: 201, description: 'Reservation created successfully' })
  async create(@Body() createReservationDto: CreateReservationDto, @Request() req) {
    return this.reservationsService.create(createReservationDto, req.user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update reservation (Client: own only)' })
  @ApiResponse({ status: 200, description: 'Reservation updated successfully' })
  async update(@Param('id') id: string, @Body() updateReservationDto: UpdateReservationDto, @Request() req) {
    return this.reservationsService.update(id, updateReservationDto, req.user);
  }

  @Post(':id/confirm')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Confirm a reservation (Admin/Employee only)' })
  @ApiResponse({ status: 200, description: 'Reservation confirmed successfully' })
  async confirm(@Param('id') id: string, @Request() req, @Body() body?: any) {
    return this.reservationsService.confirm(id, req.user, body);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a reservation' })
  @ApiResponse({ status: 200, description: 'Reservation cancelled successfully' })
  async cancel(@Param('id') id: string, @Request() req) {
    return this.reservationsService.cancel(id, req.user);
  }

  @Post(':id/complete')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @ApiOperation({ summary: 'Complete a reservation (Admin/Employee only)' })
  @ApiResponse({ status: 200, description: 'Reservation completed successfully' })
  async complete(@Param('id') id: string, @Request() req, @Body() body?: any) {
    return this.reservationsService.complete(id, req.user, body);
  }
}
