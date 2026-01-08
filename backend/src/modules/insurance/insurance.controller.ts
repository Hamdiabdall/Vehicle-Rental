import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { InsuranceService } from './insurance.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { UpdateInsuranceDto } from './dto/update-insurance.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('insurance')
@Controller('insurance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InsuranceController {
    constructor(private readonly insuranceService: InsuranceService) { }

    @Post()
    @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Record insurance' })
    create(@Body() createInsuranceDto: CreateInsuranceDto) {
        return this.insuranceService.create(createInsuranceDto);
    }

    @Get()
    @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get all insurance records' })
    findAll() {
        return this.insuranceService.findAll();
    }

    @Get(':id')
    @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get insurance record by ID' })
    findOne(@Param('id') id: string) {
        return this.insuranceService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Update insurance record' })
    update(@Param('id') id: string, @Body() updateInsuranceDto: UpdateInsuranceDto) {
        return this.insuranceService.update(id, updateInsuranceDto);
    }

    @Delete(':id')
    @Roles(UserRole.ADMIN)
    @ApiOperation({ summary: 'Delete insurance record' })
    remove(@Param('id') id: string) {
        return this.insuranceService.remove(id);
    }
}
