import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { RoomService } from "./room.service";
import { CreateRoomDto, UpdateRoomDto, FilterRoomDto } from "./dto/room.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { GetUser } from "../auth/decorators/get-user.decorator";
import { UserRole } from "@prisma/client";

@ApiTags("Rooms")
@Controller("rooms")
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create a new room (Owner only)" })
  create(@GetUser() user: any, @Body() dto: CreateRoomDto) {
    return this.roomService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: "Get all rooms with optional filters" })
  findAll(@Query() filters: FilterRoomDto) {
    return this.roomService.findAll(filters);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get room by ID" })
  findOne(@Param("id") id: string) {
    return this.roomService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Update room (Owner only)" })
  update(
    @Param("id") id: string,
    @GetUser() user: any,
    @Body() dto: UpdateRoomDto
  ) {
    return this.roomService.update(id, user.id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Delete room (Owner only)" })
  remove(@Param("id") id: string, @GetUser() user: any) {
    return this.roomService.remove(id, user.id);
  }
}
