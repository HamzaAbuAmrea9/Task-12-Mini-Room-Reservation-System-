import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalRooms,
      totalBookings,
      pendingBookings,
      confirmedBookings,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.room.count(),
      this.prisma.booking.count(),
      this.prisma.booking.count({
        where: { status: "PENDING" },
      }),
      this.prisma.booking.count({
        where: { status: "CONFIRMED" },
      }),
    ]);

    const totalRevenue = await this.prisma.booking.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { totalPrice: true },
    });

    return {
      totalUsers,
      totalRooms,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
    };
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getAllRooms() {
    return this.prisma.room.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getAllBookings() {
    return this.prisma.booking.findMany({
      include: {
        room: {
          select: {
            id: true,
            name: true,
            price: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        guest: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getRevenueByMonth() {
    const bookings = await this.prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
      },
      select: {
        totalPrice: true,
        createdAt: true,
      },
    });

    const revenueByMonth: Record<string, number> = {};

    bookings.forEach((booking) => {
      const month = booking.createdAt.toISOString().slice(0, 7); // YYYY-MM
      revenueByMonth[month] =
        (revenueByMonth[month] || 0) + Number(booking.totalPrice);
    });

    return Object.entries(revenueByMonth)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}
