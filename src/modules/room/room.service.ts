import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRoomDto, UpdateRoomDto, FilterRoomDto } from "./dto/room.dto";
import { RoomStatus } from "@prisma/client";

@Injectable()
export class RoomService {
  constructor(private prisma: PrismaService) {}

  async create(ownerId: string, dto: CreateRoomDto) {
    return this.prisma.room.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        capacity: dto.capacity,
        status: dto.status || RoomStatus.AVAILABLE,
        ownerId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(filters?: FilterRoomDto) {
    const where: any = {};

    if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
    }

    if (filters?.minCapacity) {
      where.capacity = { gte: filters.minCapacity };
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    // Check availability for date range
    if (filters?.checkIn && filters?.checkOut) {
      where.bookings = {
        none: {
          OR: [
            {
              AND: [
                { checkIn: { lte: filters.checkIn } },
                { checkOut: { gte: filters.checkIn } },
                { status: { not: "CANCELLED" } },
              ],
            },
            {
              AND: [
                { checkIn: { lte: filters.checkOut } },
                { checkOut: { gte: filters.checkOut } },
                { status: { not: "CANCELLED" } },
              ],
            },
            {
              AND: [
                { checkIn: { gte: filters.checkIn } },
                { checkOut: { lte: filters.checkOut } },
                { status: { not: "CANCELLED" } },
              ],
            },
          ],
        },
      };
    }

    return this.prisma.room.findMany({
      where,
      include: {
        owner: {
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

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        bookings: {
          where: {
            status: { not: "CANCELLED" },
          },
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
            guest: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    return room;
  }

  async update(id: string, userId: string, dto: UpdateRoomDto) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    if (room.ownerId !== userId) {
      throw new ForbiddenException("You can only update your own rooms");
    }

    return this.prisma.room.update({
      where: { id },
      data: dto,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    if (room.ownerId !== userId) {
      throw new ForbiddenException("You can only delete your own rooms");
    }

    await this.prisma.room.delete({
      where: { id },
    });

    return { message: "Room deleted successfully" };
  }

  async checkAvailability(
    roomId: string,
    checkIn: Date,
    checkOut: Date
  ): Promise<boolean> {
    const conflictingBookings = await this.prisma.booking.findMany({
      where: {
        roomId,
        status: { not: "CANCELLED" },
        OR: [
          {
            AND: [
              { checkIn: { lte: checkIn } },
              { checkOut: { gte: checkIn } },
            ],
          },
          {
            AND: [
              { checkIn: { lte: checkOut } },
              { checkOut: { gte: checkOut } },
            ],
          },
          {
            AND: [
              { checkIn: { gte: checkIn } },
              { checkOut: { lte: checkOut } },
            ],
          },
        ],
      },
    });

    return conflictingBookings.length === 0;
  }
}
