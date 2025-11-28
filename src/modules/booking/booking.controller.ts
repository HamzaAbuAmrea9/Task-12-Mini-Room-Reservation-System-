import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { BookingService } from "./booking.service";
import { CreateBookingDto } from "./dto/booking.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { GetUser } from "../auth/decorators/get-user.decorator";
import { UserRole } from "@prisma/client";

@ApiTags("Bookings")
@Controller("bookings")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth("JWT-auth")
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.GUEST)
  @ApiOperation({ summary: "Create a new booking (Guest only)" })
  create(@GetUser() user: any, @Body() dto: CreateBookingDto) {
    return this.bookingService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: "Get all bookings (filtered by role)" })
  findAll(@GetUser() user: any) {
    return this.bookingService.findAll(user.id, user.role);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get booking by ID" })
  findOne(@Param("id") id: string, @GetUser() user: any) {
    return this.bookingService.findOne(id, user.id, user.role);
  }

  @Patch(":id/cancel")
  @ApiOperation({ summary: "Cancel a booking" })
  cancel(@Param("id") id: string, @GetUser() user: any) {
    return this.bookingService.cancel(id, user.id, user.role);
  }

  @Patch(":id/confirm")
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: "Confirm a booking (Owner/Admin only)" })
  confirm(@Param("id") id: string) {
    return this.bookingService.confirm(id);
  }
}
