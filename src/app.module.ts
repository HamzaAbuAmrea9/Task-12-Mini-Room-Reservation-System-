import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./modules/auth/auth.module";
import { RoomModule } from "./modules/room/room.module";
import { BookingModule } from "./modules/booking/booking.module";
import { AdminModule } from "./modules/admin/admin.module";
import { PrismaModule } from "./modules/prisma/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    RoomModule,
    BookingModule,
    AdminModule,
  ],
})
export class AppModule {}
