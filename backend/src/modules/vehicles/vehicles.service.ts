import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleFilterDto } from './dto/vehicle-filter.dto';
import { VehicleStatus } from '@prisma/client';

@Injectable()
export class VehiclesService {
    constructor(private prisma: PrismaService) { }

    async findAll(filters: VehicleFilterDto) {
        const { page = 1, limit = 10, ...filter } = filters;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filter.brand) {
            where.brand = { contains: filter.brand };
        }

        if (filter.model) {
            where.model = { contains: filter.model };
        }

        if (filter.color) {
            where.color = { contains: filter.color };
        }

        if (filter.fuelType) {
            where.fuelType = filter.fuelType;
        }

        if (filter.transmission) {
            where.transmission = filter.transmission;
        }

        if (filter.minSeats || filter.maxSeats) {
            where.seats = {};
            if (filter.minSeats) where.seats.gte = filter.minSeats;
            if (filter.maxSeats) where.seats.lte = filter.maxSeats;
        }

        if (filter.minPrice || filter.maxPrice) {
            where.pricePerDay = {};
            if (filter.minPrice) where.pricePerDay.gte = filter.minPrice;
            if (filter.maxPrice) where.pricePerDay.lte = filter.maxPrice;
        }

        if (filter.status) {
            where.status = filter.status as VehicleStatus;
        }

        const [vehicles, total] = await Promise.all([
            this.prisma.vehicle.findMany({
                where,
                include: {
                    images: true,
                    insurance: true, // Include insurance info
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.vehicle.count({ where }),
        ]);

        return {
            data: vehicles,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id },
            include: {
                images: true,
                insurance: true,
                maintenances: true,
            },
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        return vehicle;
    }

    async create(createVehicleDto: CreateVehicleDto) {
        // Check if license plate already exists
        const existingLicensePlate = await this.prisma.vehicle.findUnique({
            where: { licensePlate: createVehicleDto.licensePlate },
        });

        if (existingLicensePlate) {
            throw new ConflictException('Vehicle with this license plate already exists');
        }

        // Check if VIN already exists
        const existingVin = await this.prisma.vehicle.findUnique({
            where: { vin: createVehicleDto.vin },
        });

        if (existingVin) {
            throw new ConflictException('Vehicle with this VIN already exists');
        }

        const status = createVehicleDto.status ? (createVehicleDto.status as VehicleStatus) : VehicleStatus.AVAILABLE;

        const vehicle = await this.prisma.vehicle.create({
            data: {
                ...createVehicleDto,
                status,
                // available field removed
                features: createVehicleDto.features || null,
                images: createVehicleDto.images ? {
                    create: createVehicleDto.images.map((image, index) => ({
                        url: image.url,
                        altText: image.altText,
                        isPrimary: index === 0,
                    })),
                } : undefined,
            },
            include: {
                images: true,
            },
        });

        // Log the action
        await this.prisma.auditLog.create({
            data: {
                action: 'CREATE_VEHICLE',
                entityType: 'Vehicle',
                entityId: vehicle.id,
                details: createVehicleDto as any,
            },
        });

        return vehicle;
    }

    async update(id: string, updateVehicleDto: UpdateVehicleDto) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id },
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        // Check if new license plate already exists
        if (updateVehicleDto.licensePlate && updateVehicleDto.licensePlate !== vehicle.licensePlate) {
            const existingLicensePlate = await this.prisma.vehicle.findUnique({
                where: { licensePlate: updateVehicleDto.licensePlate },
            });

            if (existingLicensePlate) {
                throw new ConflictException('Vehicle with this license plate already exists');
            }
        }

        // Check if new VIN already exists
        if (updateVehicleDto.vin && updateVehicleDto.vin !== vehicle.vin) {
            const existingVin = await this.prisma.vehicle.findUnique({
                where: { vin: updateVehicleDto.vin },
            });

            if (existingVin) {
                throw new ConflictException('Vehicle with this VIN already exists');
            }
        }

        // Separate images and features from the rest of the data
        const { images, features, ...rest } = updateVehicleDto;

        // Handle images update if provided
        if (images !== undefined) {
            // Delete existing images
            await this.prisma.vehicleImage.deleteMany({
                where: { vehicleId: id },
            });

            // Add new images if provided
            if (images && images.length > 0) {
                await this.prisma.vehicleImage.createMany({
                    data: images.map((image, index) => ({
                        vehicleId: id,
                        url: image.url,
                        altText: image.altText,
                        isPrimary: index === 0 || image.isPrimary,
                    })),
                });
            }
        }

        const updatedVehicle = await this.prisma.vehicle.update({
            where: { id },
            data: {
                ...rest,
                ...(features !== undefined && { features: features as any }),
            },
            include: {
                images: true,
            },
        });

        // Log the action
        await this.prisma.auditLog.create({
            data: {
                action: 'UPDATE_VEHICLE',
                entityType: 'Vehicle',
                entityId: id,
                details: updateVehicleDto as any,
            },
        });

        return updatedVehicle;
    }

    async remove(id: string) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id },
            include: {
                reservations: {
                    where: {
                        status: { in: ['PENDING', 'CONFIRMED'] },
                    },
                },
            },
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        // Check if vehicle has active reservations
        if (vehicle.reservations.length > 0) {
            throw new BadRequestException('Cannot delete vehicle with active reservations');
        }

        await this.prisma.vehicle.delete({
            where: { id },
        });

        // Log the action
        await this.prisma.auditLog.create({
            data: {
                action: 'DELETE_VEHICLE',
                entityType: 'Vehicle',
                entityId: id,
                details: { licensePlate: vehicle.licensePlate },
            },
        });

        return { message: 'Vehicle deleted successfully' };
    }

    async checkAvailability(id: string, startDate: Date, endDate: Date) {
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id },
        });

        if (!vehicle) {
            throw new NotFoundException('Vehicle not found');
        }

        if (vehicle.status !== VehicleStatus.AVAILABLE) {
            return {
                available: false,
                message: `Vehicle is currently ${vehicle.status.toLowerCase()}`,
            };
        }

        const conflictingReservations = await this.prisma.reservation.findMany({
            where: {
                vehicleId: id,
                status: { in: ['PENDING', 'CONFIRMED'] },
                OR: [
                    {
                        startDate: { lte: endDate },
                        endDate: { gte: startDate },
                    },
                ],
            },
        });

        const available = conflictingReservations.length === 0;

        return {
            available,
            message: available ? 'Vehicle is available for the selected dates' : 'Vehicle is not available for the selected dates',
            conflictingReservations: available ? [] : conflictingReservations,
        };
    }
}