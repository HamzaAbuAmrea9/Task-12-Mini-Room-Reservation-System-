import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsDateString, IsNotEmpty } from "class-validator";
import { Type } from "class-transformer";

export class CreateBookingDto {
  @ApiProperty({ example: "uuid-of-room" })
  @IsString()
  @IsNotEmpty()
  roomId: string;

  @ApiProperty({ example: "2024-03-01" })
  @IsDateString()
  checkIn: string;

  @ApiProperty({ example: "2024-03-05" })
  @IsDateString()
  checkOut: string;
}

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: ["CONFIRMED", "CANCELLED"] })
  @IsString()
  status: string;
}
