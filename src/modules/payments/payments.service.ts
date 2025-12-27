import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';
import { PaymentFilterDto } from './dto/payment-filter.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: PaymentFilterDto, currentUser: { id: string; role: UserRole }) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.reservationId) where.reservationId = filters.reservationId;

    if (currentUser.role === UserRole.CLIENT) {
      where.reservation = { is: { userId: currentUser.id } };
    }

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reservation: {
            include: {
              vehicle: true,
              user: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
            },
          },
          processedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
        },
      }),
      this.prisma.payment.count({ where }),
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
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        reservation: {
          include: {
            vehicle: true,
            user: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
          },
        },
        processedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (currentUser.role === UserRole.CLIENT && payment.reservation.userId !== currentUser.id) {
      throw new ForbiddenException('You can only access payments for your own reservations');
    }

    return payment;
  }

  async create(createPaymentDto: CreatePaymentDto, currentUser: { id: string; role: UserRole }) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id: createPaymentDto.reservationId },
      include: { payment: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.payment) {
      throw new BadRequestException('Payment already exists for this reservation');
    }

    if (currentUser.role === UserRole.CLIENT && reservation.userId !== currentUser.id) {
      throw new ForbiddenException('You can only pay for your own reservations');
    }

    if (
      currentUser.role === UserRole.CLIENT &&
      createPaymentDto.amount !== undefined &&
      createPaymentDto.amount !== reservation.totalPrice
    ) {
      throw new BadRequestException('Clients cannot override the reservation total price');
    }

    const amount = createPaymentDto.amount ?? reservation.totalPrice;
    if (amount <= 0) {
      throw new BadRequestException('Payment amount must be greater than 0');
    }

    const payment = await this.prisma.payment.create({
      data: {
        reservationId: reservation.id,
        amount,
        method: createPaymentDto.method,
        transactionId: createPaymentDto.transactionId,
        status: 'pending',
        notes: createPaymentDto.notes,
      },
      include: {
        reservation: { include: { vehicle: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CREATE_PAYMENT',
        entityType: 'Payment',
        entityId: payment.id,
        userId: currentUser.id,
        details: createPaymentDto as any,
      },
    });

    return payment;
  }

  async confirm(id: string, confirmPaymentDto: ConfirmPaymentDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role === UserRole.CLIENT) {
      throw new ForbiddenException('Only employees/admins can confirm payments');
    }

    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === 'completed') {
      throw new BadRequestException('Payment is already completed');
    }

    const updated = await this.prisma.payment.update({
      where: { id },
      data: {
        status: 'completed',
        paidAt: new Date(),
        processedById: currentUser.id,
        ...(confirmPaymentDto.transactionId ? { transactionId: confirmPaymentDto.transactionId } : {}),
        ...(confirmPaymentDto.notes ? { notes: confirmPaymentDto.notes } : {}),
      },
      include: {
        reservation: { include: { vehicle: true } },
        processedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CONFIRM_PAYMENT',
        entityType: 'Payment',
        entityId: id,
        userId: currentUser.id,
        details: confirmPaymentDto as any,
      },
    });

    return updated;
  }

  async refund(id: string, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role === UserRole.CLIENT) {
      throw new ForbiddenException('Only employees/admins can refund payments');
    }

    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'completed') {
      throw new BadRequestException('Only completed payments can be refunded');
    }

    const updated = await this.prisma.payment.update({
      where: { id },
      data: {
        status: 'refunded',
        processedById: currentUser.id,
      },
      include: {
        reservation: { include: { vehicle: true } },
        processedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'REFUND_PAYMENT',
        entityType: 'Payment',
        entityId: id,
        userId: currentUser.id,
      },
    });

    return updated;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role === UserRole.CLIENT) {
      throw new ForbiddenException('Only employees/admins can update payments');
    }

    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const data: any = {};
    if (updatePaymentDto.method !== undefined) data.method = updatePaymentDto.method;
    if (updatePaymentDto.transactionId !== undefined) data.transactionId = updatePaymentDto.transactionId;
    if (updatePaymentDto.notes !== undefined) data.notes = updatePaymentDto.notes;
    if (updatePaymentDto.amount !== undefined) data.amount = updatePaymentDto.amount;
    if (updatePaymentDto.status !== undefined) data.status = updatePaymentDto.status;

    const updated = await this.prisma.payment.update({
      where: { id },
      data,
      include: {
        reservation: { include: { vehicle: true } },
        processedBy: { select: { id: true, email: true, firstName: true, lastName: true, role: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE_PAYMENT',
        entityType: 'Payment',
        entityId: id,
        userId: currentUser.id,
        details: updatePaymentDto as any,
      },
    });

    return updated;
  }
}
