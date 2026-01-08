import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { UpdateInsuranceDto } from './dto/update-insurance.dto';

@Injectable()
export class InsuranceService {
    constructor(private prisma: PrismaService) { }

    async create(createInsuranceDto: CreateInsuranceDto) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: createInsuranceDto.vehicleId },
            include: { insurance: true }
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        if (vehicle.insurance) {
            throw new ConflictException('Insurance already exists for this vehicle');
        }

        return this.prisma.insurance.create({
            data: {
                ...createInsuranceDto,
                startDate: new Date(createInsuranceDto.startDate),
                endDate: new Date(createInsuranceDto.endDate),
            },
        });
    }

    async findAll() {
        return this.prisma.insurance.findMany({
            include: {
                vehicle: true,
            },
            orderBy: { startDate: 'desc' }
        });
    }

    async findOne(id: string) {
        const insurance = await this.prisma.insurance.findUnique({
            where: { id },
            include: { vehicle: true },
        });

        if (!insurance) {
            throw new NotFoundException('Insurance record not found');
        }

        return insurance;
    }

    async update(id: string, updateInsuranceDto: UpdateInsuranceDto) {
        const insurance = await this.prisma.insurance.findUnique({
            where: { id },
        });

        if (!insurance) {
            throw new NotFoundException('Insurance record not found');
        }

        const { startDate, endDate, ...rest } = updateInsuranceDto;

        return this.prisma.insurance.update({
            where: { id },
            data: {
                ...rest,
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
            },
            include: { vehicle: true }
        });
    }

    async remove(id: string) {
        const insurance = await this.prisma.insurance.findUnique({ where: { id } });
        if (!insurance) throw new NotFoundException('Insurance record not found');

        return this.prisma.insurance.delete({ where: { id } });
    }
}
