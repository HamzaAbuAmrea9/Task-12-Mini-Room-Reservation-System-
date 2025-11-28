import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RoomService } from "../room/room.service";
import { CreateBookingDto } from "./dto/booking.dto";
import { BookingStatus } from "@prisma/client";

@Injectable()
export class BookingService {
  constructor(
    private prisma: PrismaService,
    private roomService: RoomService
  ) {}

  async create(guestId: string, dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);

    // Validate dates
    if (checkIn >= checkOut) {
      throw new BadRequestException(
        "Check-out date must be after check-in date"
      );
    }

    if (checkIn < new Date()) {
      throw new BadRequestException("Check-in date cannot be in the past");
    }

    // Check if room exists
    const room = await this.prisma.room.findUnique({
      where: { id: dto.roomId },
    });

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    // Check room availability
    const isAvailable = await this.roomService.checkAvailability(
      dto.roomId,
      checkIn,
      checkOut
    );

    if (!isAvailable) {
      throw new BadRequestException(
        "Room is not available for the selected dates"
      );
    }

    // Calculate total price
    const days = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = Number(room.price) * days;

    // Create booking
    return this.prisma.booking.create({
      data: {
        roomId: dto.roomId,
        guestId,
        checkIn,
        checkOut,
        totalPrice,
        status: BookingStatus.PENDING,
      },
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
    });
  }

  async findAll(userId: string, userRole: string) {
    const where: any = {};

    if (userRole === "GUEST") {
      where.guestId = userId;
    } else if (userRole === "OWNER") {
      where.room = { ownerId: userId };
    }
    // ADMIN sees all bookings (no filter)

    return this.prisma.booking.findMany({
      where,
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

  async findOne(id: string, userId: string, userRole: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        room: {
          include: {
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
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    // Check permissions
    if (
      userRole !== "ADMIN" &&
      booking.guestId !== userId &&
      booking.room.ownerId !== userId
    ) {
      throw new ForbiddenException("You do not have access to this booking");
    }

    return booking;
  }

  async cancel(id: string, userId: string, userRole: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        room: true,
      },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    // Check permissions
    if (
      userRole !== "ADMIN" &&
      booking.guestId !== userId &&
      booking.room.ownerId !== userId
    ) {
      throw new ForbiddenException(
        "You do not have permission to cancel this booking"
      );
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException("Booking is already cancelled");
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            price: true,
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
    });
  }

  async confirm(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found");
    }

    if (booking.status === BookingStatus.CONFIRMED) {
      throw new BadRequestException("Booking is already confirmed");
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException("Cannot confirm a cancelled booking");
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CONFIRMED,
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            price: true,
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
    });
  }
}
