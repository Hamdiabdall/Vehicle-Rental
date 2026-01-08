import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ReservationStatus } from '@prisma/client';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) { }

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
      // @ts-ignore
      this.prisma.vehicle.count({ where: { status: 'AVAILABLE' } }),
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

  async dailyRentals(range?: { startDate?: Date; endDate?: Date }) {
    const startDate = range?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
    const endDate = range?.endDate || new Date();

    const reservations = await this.prisma.reservation.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          in: [ReservationStatus.CONFIRMED, ReservationStatus.COMPLETED],
        },
      },
      select: {
        createdAt: true,
      },
    });

    // Group by date
    const dailyCount: Record<string, number> = {};
    reservations.forEach(res => {
      const date = res.createdAt.toISOString().split('T')[0];
      dailyCount[date] = (dailyCount[date] || 0) + 1;
    });

    // Fill in missing dates with 0
    const result = [];
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        count: dailyCount[dateStr] || 0,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return result;
  }

  async revenueOverTime(range?: { startDate?: Date; endDate?: Date }) {
    const startDate = range?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = range?.endDate || new Date();

    const payments = await this.prisma.payment.findMany({
      where: {
        paidAt: {
          gte: startDate,
          lte: endDate,
        },
        status: 'completed',
      },
      select: {
        paidAt: true,
        amount: true,
      },
    });

    // Group by date
    const dailyRevenue: Record<string, number> = {};
    payments.forEach(payment => {
      const date = payment.paidAt.toISOString().split('T')[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + payment.amount;
    });

    // Add gains from deposits (Deposit - Refund)
    const contracts = await this.prisma.contract.findMany({
      where: {
        updatedAt: {
          gte: startDate,
          lte: endDate,
        },
        status: 'CLOSED' as any,
      },
      select: {
        updatedAt: true,
        depositAmount: true,
        refundAmount: true,
      },
    });

    contracts.forEach(contract => {
      const date = contract.updatedAt.toISOString().split('T')[0];
      const gain = contract.depositAmount - (contract.refundAmount || 0);
      if (gain > 0) {
        dailyRevenue[date] = (dailyRevenue[date] || 0) + gain;
      }
    });

    // Fill in missing dates
    const result = [];
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        revenue: dailyRevenue[dateStr] || 0,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return result;
  }

  async popularVehicles() {
    const vehicles = await this.prisma.vehicle.findMany({
      include: {
        reservations: {
          where: {
            status: {
              in: [ReservationStatus.CONFIRMED, ReservationStatus.COMPLETED],
            },
          },
        },
      },
    });

    return vehicles
      .map(v => ({
        id: v.id,
        name: `${v.brand} ${v.model}`,
        rentals: v.reservations.length,
      }))
      .sort((a, b) => b.rentals - a.rentals)
      .slice(0, 10);
  }

  async vehicleUtilization() {
    const total = await this.prisma.vehicle.count();
    // @ts-ignore
    const available = await this.prisma.vehicle.count({ where: { status: 'AVAILABLE' } });
    const inUse = total - available;

    return [
      { status: 'AVAILABLE', count: available },
      { status: 'IN_USE', count: inUse },
    ];
  }

  async clientStats(userId: string) {
    const [totalReservations, completedReservations, cancelledReservations, payments, contracts] = await Promise.all([
      this.prisma.reservation.count({ where: { userId } }),
      this.prisma.reservation.count({ where: { userId, status: ReservationStatus.COMPLETED } }),
      this.prisma.reservation.count({ where: { userId, status: ReservationStatus.CANCELLED } }),
      this.prisma.payment.aggregate({
        where: { reservation: { userId }, status: 'completed' },
        _sum: { amount: true },
      }),
      this.prisma.contract.findMany({
        where: {
          reservation: { userId },
          status: 'CLOSED' as any,
        },
        select: {
          depositAmount: true,
          refundAmount: true,
        },
      }),
    ]);

    let extraSpent = 0;
    (contracts as any[]).forEach(c => {
      extraSpent += (c.depositAmount - (c.refundAmount || 0));
    });

    const favoriteVehicle = await this.prisma.reservation.groupBy({
      by: ['vehicleId'],
      where: { userId, status: ReservationStatus.COMPLETED },
      _count: { vehicleId: true },
      orderBy: { _count: { vehicleId: 'desc' } },
      take: 1,
    });

    let favoriteVehicleDetails = null;
    if (favoriteVehicle.length > 0) {
      favoriteVehicleDetails = await this.prisma.vehicle.findUnique({
        where: { id: favoriteVehicle[0].vehicleId },
        select: { brand: true, model: true },
      });
    }

    return {
      reservations: {
        total: totalReservations,
        completed: completedReservations,
        cancelled: cancelledReservations,
      },
      financial: {
        totalSpent: (payments._sum.amount ?? 0) + extraSpent,
      },
      favoriteVehicle: favoriteVehicleDetails
        ? `${favoriteVehicleDetails.brand} ${favoriteVehicleDetails.model}`
        : 'None yet',
    };
  }
}
