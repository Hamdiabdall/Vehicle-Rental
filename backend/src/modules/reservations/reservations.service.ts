import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReservationStatus, UserRole, VehicleStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationFilterDto } from './dto/reservation-filter.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) { }

  private calculateTotalPrice(pricePerDay: number, startDate: Date, endDate: Date) {
    const msPerDay = 1000 * 60 * 60 * 24;
    const diffMs = endDate.getTime() - startDate.getTime();

    if (diffMs < 0) {
      throw new BadRequestException('End date cannot be before start date');
    }

    // Inclusive calculation: count start day, end day, and all days in between
    // e.g., 10th to 11th = 2 days
    const days = Math.floor(diffMs / msPerDay) + 1;
    return days * pricePerDay;
  }

  private async assertVehicleAvailable(vehicleId: string, startDate: Date, endDate: Date, excludeReservationId?: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.status !== VehicleStatus.AVAILABLE) {
      throw new BadRequestException('Vehicle is currently unavailable');
    }

    const conflictCount = await this.prisma.reservation.count({
      where: {
        ...(excludeReservationId ? { id: { not: excludeReservationId } } : {}),
        vehicleId,
        status: { in: [ReservationStatus.PENDING, ReservationStatus.CONFIRMED] },
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
        ],
      },
    });

    if (conflictCount > 0) {
      throw new BadRequestException('Vehicle is not available for the selected dates');
    }

    return vehicle;
  }

  async findAll(filters: ReservationFilterDto, currentUser: { id: string; role: UserRole }) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters.status) where.status = filters.status;
    if (filters.vehicleId) where.vehicleId = filters.vehicleId;

    if (filters.startDate) where.startDate = { gte: new Date(filters.startDate) };
    if (filters.endDate) where.endDate = { lte: new Date(filters.endDate) };

    if (currentUser.role === UserRole.CLIENT) {
      where.userId = currentUser.id;
    } else if (filters.userId) {
      where.userId = filters.userId;
    }

    const [data, total] = await Promise.all([
      this.prisma.reservation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          vehicle: true,
          payment: true,
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          validatedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
        },
      }),
      this.prisma.reservation.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, currentUser: { id: string; role: UserRole }) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: {
        vehicle: true,
        payment: true,
        user: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
        validatedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (currentUser.role === UserRole.CLIENT && reservation.userId !== currentUser.id) {
      throw new ForbiddenException('You can only access your own reservations');
    }

    return reservation;
  }

  async create(createReservationDto: CreateReservationDto, currentUser: { id: string; role: UserRole }) {
    const startDate = new Date(createReservationDto.startDate);
    const endDate = new Date(createReservationDto.endDate);

    const userId = currentUser.role === UserRole.CLIENT ? currentUser.id : createReservationDto.userId || currentUser.id;

    const vehicle = await this.assertVehicleAvailable(createReservationDto.vehicleId, startDate, endDate);
    const totalPrice = this.calculateTotalPrice(vehicle.pricePerDay, startDate, endDate);

    // Create reservation WITHOUT changing vehicle status
    const reservation = await this.prisma.reservation.create({
      data: {
        userId,
        vehicleId: createReservationDto.vehicleId,
        startDate,
        endDate,
        totalPrice,
        notes: createReservationDto.notes,
        pickupLocation: createReservationDto.pickupLocation,
        returnLocation: createReservationDto.returnLocation,
        status: ReservationStatus.PENDING,
      },
      include: {
        vehicle: true,
        payment: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CREATE_RESERVATION',
        entityType: 'Reservation',
        entityId: reservation.id,
        userId: currentUser.id,
        details: { ...createReservationDto, userId, totalPrice },
      },
    });

    return reservation;
  }

  async update(id: string, updateReservationDto: UpdateReservationDto, currentUser: { id: string; role: UserRole }) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: { vehicle: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (currentUser.role === UserRole.CLIENT && reservation.userId !== currentUser.id) {
      throw new ForbiddenException('You can only update your own reservations');
    }

    const data: any = {};

    if (updateReservationDto.notes !== undefined) data.notes = updateReservationDto.notes;
    if (updateReservationDto.pickupLocation !== undefined) data.pickupLocation = updateReservationDto.pickupLocation;
    if (updateReservationDto.returnLocation !== undefined) data.returnLocation = updateReservationDto.returnLocation;

    const wantsToChangeDates = !!updateReservationDto.startDate || !!updateReservationDto.endDate;
    if (wantsToChangeDates) {
      if (reservation.status !== ReservationStatus.PENDING) {
        throw new BadRequestException('Only PENDING reservations can change dates');
      }

      const startDate = updateReservationDto.startDate ? new Date(updateReservationDto.startDate) : reservation.startDate;
      const endDate = updateReservationDto.endDate ? new Date(updateReservationDto.endDate) : reservation.endDate;

      await this.assertVehicleAvailable(reservation.vehicleId, startDate, endDate, reservation.id);
      data.startDate = startDate;
      data.endDate = endDate;
      data.totalPrice = this.calculateTotalPrice(reservation.vehicle.pricePerDay, startDate, endDate);
    }

    if (updateReservationDto.status) {
      if (currentUser.role === UserRole.CLIENT) {
        if (updateReservationDto.status !== ReservationStatus.CANCELLED) {
          throw new ForbiddenException('Clients can only cancel reservations');
        }
        const cancellableStatuses: ReservationStatus[] = [
          ReservationStatus.PENDING,
          ReservationStatus.CONFIRMED,
        ];
        if (!cancellableStatuses.includes(reservation.status)) {
          throw new BadRequestException('Reservation cannot be cancelled');
        }
        data.status = ReservationStatus.CANCELLED;
      } else {
        data.status = updateReservationDto.status;
        if (updateReservationDto.status === ReservationStatus.CONFIRMED) {
          data.validatedById = currentUser.id;
        }
      }
    }

    const updated = await this.prisma.reservation.update({
      where: { id },
      data,
      include: {
        vehicle: true,
        payment: true,
        validatedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE_RESERVATION',
        entityType: 'Reservation',
        entityId: id,
        userId: currentUser.id,
        details: updateReservationDto as any,
      },
    });

    return updated;
  }

  async confirm(id: string, currentUser: { id: string; role: UserRole }, contractData?: { startMileage: number; startVehicleState: string; depositAmount: number }) {
    // Only employees and admins can confirm
    if (currentUser.role !== UserRole.ADMIN && currentUser.role !== UserRole.EMPLOYEE) {
      throw new ForbiddenException('Only employees and admins can confirm reservations');
    }

    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: { vehicle: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.status !== 'PENDING') {
      throw new BadRequestException('Only PENDING reservations can be confirmed');
    }

    // Use transaction for atomicity
    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Update vehicle status to RESERVED first, then IN_USE
      await tx.vehicle.update({
        where: { id: reservation.vehicleId },
        data: { status: VehicleStatus.RESERVED },
      });

      // Immediately set to IN_USE (customer is picking up)
      await tx.vehicle.update({
        where: { id: reservation.vehicleId },
        data: { status: VehicleStatus.IN_USE },
      });

      // 2. Update reservation status to CONFIRMED
      const updated = await tx.reservation.update({
        where: { id },
        data: {
          status: ReservationStatus.CONFIRMED,
          validatedById: currentUser.id,
        },
        include: { vehicle: true, payment: true },
      });

      // 3. Create Contract with provided data or defaults
      const contract = await tx.contract.create({
        data: {
          reservationId: id,
          dateSignature: new Date(),
          startMileage: contractData?.startMileage || reservation.vehicle.mileage,
          startVehicleState: contractData?.startVehicleState || 'Good',
          depositAmount: contractData?.depositAmount || (reservation.totalPrice * 0.2),
          status: 'ACTIVE' as any,
        },
      });

      // 4. Create Invoice linked to Contract
      const amountHT = reservation.totalPrice / 1.19;
      const amountTVA = reservation.totalPrice - amountHT;

      await tx.invoice.create({
        data: {
          contractId: contract.id,
          dateIssued: new Date(),
          amountHT: amountHT,
          amountTVA: amountTVA,
          amountTTC: reservation.totalPrice,
          status: 'PAID' as any,
        },
      });

      // 5. Create Payment record (cash)
      await tx.payment.create({
        data: {
          reservationId: id,
          amount: reservation.totalPrice,
          method: 'cash',
          status: 'completed',
          paidAt: new Date(),
        },
      });

      return updated;
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CONFIRM_RESERVATION',
        entityType: 'Reservation',
        entityId: id,
        userId: currentUser.id,
        details: { reservationId: id, contractData },
      },
    });

    return result;
  }

  async cancel(id: string, currentUser: { id: string; role: UserRole }) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (currentUser.role === UserRole.CLIENT && reservation.userId !== currentUser.id) {
      throw new ForbiddenException('You can only cancel your own reservations');
    }

    const cancellableStatuses: ReservationStatus[] = [
      ReservationStatus.PENDING,
      ReservationStatus.CONFIRMED,
    ];
    if (!cancellableStatuses.includes(reservation.status)) {
      throw new BadRequestException('Reservation cannot be cancelled');
    }

    // Use transaction to update both reservation and vehicle
    const result = await this.prisma.$transaction(async (tx) => {
      // Set vehicle back to AVAILABLE
      await tx.vehicle.update({
        where: { id: reservation.vehicleId },
        data: { status: VehicleStatus.AVAILABLE },
      });

      // Cancel reservation
      const updatedReservation = await tx.reservation.update({
        where: { id },
        data: { status: ReservationStatus.CANCELLED },
        include: { vehicle: true, payment: true },
      });

      return updatedReservation;
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CANCEL_RESERVATION',
        entityType: 'Reservation',
        entityId: id,
        userId: currentUser.id,
      },
    });

    return result;
  }

  async complete(id: string, currentUser: { id: string; role: UserRole }, returnData?: { returnMileage: number; returnVehicleState: string; refundAmount?: number }) {
    // Only employees and admins can complete
    if (currentUser.role !== UserRole.ADMIN && currentUser.role !== UserRole.EMPLOYEE) {
      throw new ForbiddenException('Only employees and admins can complete reservations');
    }

    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: { vehicle: true, contract: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.status !== 'CONFIRMED') {
      throw new BadRequestException('Only CONFIRMED reservations can be completed');
    }

    // Use transaction for atomicity
    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Update vehicle status to AVAILABLE
      await tx.vehicle.update({
        where: { id: reservation.vehicleId },
        data: { status: VehicleStatus.AVAILABLE },
      });

      // 2. Update reservation status to COMPLETED
      const updated = await tx.reservation.update({
        where: { id },
        data: { status: ReservationStatus.COMPLETED },
        include: { vehicle: true, payment: true, contract: true },
      });

      // 3. Close the contract if exists
      if (updated.contract) {
        await tx.contract.update({
          where: { id: updated.contract.id },
          data: {
            status: 'CLOSED' as any,
            returnMileage: returnData?.returnMileage || reservation.vehicle.mileage,
            returnVehicleState: returnData?.returnVehicleState || 'Good',
            refundAmount: returnData?.refundAmount !== undefined ? parseFloat(returnData.refundAmount.toString()) : 0,
          },
        });
      }

      return updated;
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'COMPLETE_RESERVATION',
        entityType: 'Reservation',
        entityId: id,
        userId: currentUser.id,
        details: { reservationId: id, returnData },
      },
    });

    return result;
  }
}
