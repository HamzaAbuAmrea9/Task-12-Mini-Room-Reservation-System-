import { Module } from "@nestjs/common";
import { BookingService } from "./booking.service";
import { BookingController } from "./booking.controller";
import { PrismaModule } from "../prisma/prisma.module";
import { RoomModule } from "../room/room.module";

@Module({
  imports: [PrismaModule, RoomModule],
  controllers: [BookingController],
  providers: [BookingService],
})
export class BookingModule {}
