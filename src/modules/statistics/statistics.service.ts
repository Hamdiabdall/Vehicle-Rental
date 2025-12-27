import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ReservationStatus } from '@prisma/client';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async overview(range?: { startDate?: Date; endDate?: Date }) {
    const reservationWhere: any = {};
    const paymentWhere: any = {};

    if (range?.startDate || range?.endDate) {
      reservationWhere.createdAt = {};
      paymentWhere.createdAt = {};

      if (range?.startDate) {
        reservationWhere.createdAt.gte = range.startDate;
        paymentWhere.createdAt.gte = range.startDate;
      }

      if (range?.endDate) {
        reservationWhere.createdAt.lte = range.endDate;
        paymentWhere.createdAt.lte = range.endDate;
      }
    }

    const [
      totalUsers,
      totalClients,
      totalEmployees,
      totalAdmins,
      totalVehicles,
      availableVehicles,
      totalReservations,
      pendingReservations,
      confirmedReservations,
      cancelledReservations,
      completedReservations,
      totalPayments,
      completedPayments,
      revenueAgg,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: 'CLIENT' } }),
      this.prisma.user.count({ where: { role: 'EMPLOYEE' } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
      this.prisma.vehicle.count(),
      this.prisma.vehicle.count({ where: { available: true } }),
      this.prisma.reservation.count({ where: reservationWhere }),
      this.prisma.reservation.count({ where: { ...reservationWhere, status: ReservationStatus.PENDING } }),
      this.prisma.reservation.count({ where: { ...reservationWhere, status: ReservationStatus.CONFIRMED } }),
      this.prisma.reservation.count({ where: { ...reservationWhere, status: ReservationStatus.CANCELLED } }),
      this.prisma.reservation.count({ where: { ...reservationWhere, status: ReservationStatus.COMPLETED } }),
      this.prisma.payment.count({ where: paymentWhere }),
      this.prisma.payment.count({ where: { ...paymentWhere, status: 'completed' } }),
      this.prisma.payment.aggregate({
        where: { ...paymentWhere, status: 'completed' },
        _sum: { amount: true },
      }),
    ]);

    return {
      users: {
        total: totalUsers,
        clients: totalClients,
        employees: totalEmployees,
        admins: totalAdmins,
      },
      vehicles: {
        total: totalVehicles,
        available: availableVehicles,
      },
      reservations: {
        total: totalReservations,
        pending: pendingReservations,
        confirmed: confirmedReservations,
        cancelled: cancelledReservations,
        completed: completedReservations,
      },
      payments: {
        total: totalPayments,
        completed: completedPayments,
        revenue: revenueAgg._sum.amount ?? 0,
      },
    };
  }
}
