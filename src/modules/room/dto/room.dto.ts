import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNumber, IsEnum, IsOptional, Min } from "class-validator";
import { RoomStatus } from "@prisma/client";
import { Type } from "class-transformer";

export class CreateRoomDto {
  @ApiProperty({ example: "Deluxe Suite" })
  @IsString()
  name: string;

  @ApiProperty({ example: "Spacious suite with ocean view" })
  @IsString()
  description: string;

  @ApiProperty({ example: 250.5 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(1)
  capacity: number;

  @ApiProperty({ enum: RoomStatus, example: "AVAILABLE", default: "AVAILABLE" })
  @IsEnum(RoomStatus)
  @IsOptional()
  status?: RoomStatus;
}

export class UpdateRoomDto {
  @ApiPropertyOptional({ example: "Deluxe Suite" })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: "Spacious suite with ocean view" })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 250.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  capacity?: number;

  @ApiPropertyOptional({ enum: RoomStatus, example: "AVAILABLE" })
  @IsEnum(RoomStatus)
  @IsOptional()
  status?: RoomStatus;
}

export class FilterRoomDto {
  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @ApiPropertyOptional({ example: 500 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minCapacity?: number;

  @ApiPropertyOptional({ enum: RoomStatus, example: "AVAILABLE" })
  @IsEnum(RoomStatus)
  @IsOptional()
  status?: RoomStatus;

  @ApiPropertyOptional({ example: "2024-03-01" })
  @IsOptional()
  @Type(() => Date)
  checkIn?: Date;

  @ApiPropertyOptional({ example: "2024-03-05" })
  @IsOptional()
  @Type(() => Date)
  checkOut?: Date;
}
