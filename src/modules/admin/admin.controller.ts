import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "@prisma/client";

@ApiTags("Admin")
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth("JWT-auth")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  @ApiOperation({ summary: "Get dashboard statistics (Admin only)" })
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get("users")
  @ApiOperation({ summary: "Get all users (Admin only)" })
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get("rooms")
  @ApiOperation({ summary: "Get all rooms (Admin only)" })
  getAllRooms() {
    return this.adminService.getAllRooms();
  }

  @Get("bookings")
  @ApiOperation({ summary: "Get all bookings (Admin only)" })
  getAllBookings() {
    return this.adminService.getAllBookings();
  }

  @Get("revenue")
  @ApiOperation({ summary: "Get revenue by month (Admin only)" })
  getRevenue() {
    return this.adminService.getRevenueByMonth();
  }
}
