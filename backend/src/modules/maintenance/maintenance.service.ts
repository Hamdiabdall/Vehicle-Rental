import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';

@Injectable()
export class MaintenanceService {
    constructor(private prisma: PrismaService) { }

    async create(createMaintenanceDto: CreateMaintenanceDto) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: createMaintenanceDto.vehicleId },
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        return this.prisma.maintenance.create({
            data: {
                ...createMaintenanceDto,
                date: new Date(createMaintenanceDto.date),
            },
        });
    }

    async findAll() {
        return this.prisma.maintenance.findMany({
            include: {
                vehicle: true,
            },
            orderBy: { date: 'desc' }
        });
    }

    async findOne(id: string) {
        const maintenance = await this.prisma.maintenance.findUnique({
            where: { id },
            include: { vehicle: true },
        });

        if (!maintenance) {
            throw new NotFoundException('Maintenance record not found');
        }

        return maintenance;
    }

    async update(id: string, updateMaintenanceDto: UpdateMaintenanceDto) {
        const maintenance = await this.prisma.maintenance.findUnique({
            where: { id },
        });

        if (!maintenance) {
            throw new NotFoundException('Maintenance record not found');
        }

        const { date, ...rest } = updateMaintenanceDto;

        return this.prisma.maintenance.update({
            where: { id },
            data: {
                ...rest,
                ...(date && { date: new Date(date) }),
            },
        });
    }

    async remove(id: string) {
        const maintenance = await this.prisma.maintenance.findUnique({ where: { id } });
        if (!maintenance) throw new NotFoundException('Maintenance record not found');

        return this.prisma.maintenance.delete({ where: { id } });
    }
}
