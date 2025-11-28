import {
  PrismaClient,
  UserRole,
  RoomStatus,
  BookingStatus,
} from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clean existing data
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@reservation.com",
      password: hashedPassword,
      name: "Admin User",
      role: UserRole.ADMIN,
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      email: "owner1@example.com",
      password: hashedPassword,
      name: "John Owner",
      role: UserRole.OWNER,
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      email: "owner2@example.com",
      password: hashedPassword,
      name: "Jane Owner",
      role: UserRole.OWNER,
    },
  });

  const guest1 = await prisma.user.create({
    data: {
      email: "guest1@example.com",
      password: hashedPassword,
      name: "Alice Guest",
      role: UserRole.GUEST,
    },
  });

  const guest2 = await prisma.user.create({
    data: {
      email: "guest2@example.com",
      password: hashedPassword,
      name: "Bob Guest",
      role: UserRole.GUEST,
    },
  });

  console.log("✅ Created users");

  // Create rooms
  const room1 = await prisma.room.create({
    data: {
      name: "Deluxe Suite",
      description: "Spacious suite with ocean view and private balcony",
      price: 250.0,
      capacity: 2,
      status: RoomStatus.AVAILABLE,
      ownerId: owner1.id,
    },
  });

  const room2 = await prisma.room.create({
    data: {
      name: "Family Room",
      description: "Large room perfect for families with two queen beds",
      price: 180.0,
      capacity: 4,
      status: RoomStatus.AVAILABLE,
      ownerId: owner1.id,
    },
  });

  const room3 = await prisma.room.create({
    data: {
      name: "Standard Room",
      description: "Comfortable room with all basic amenities",
      price: 100.0,
      capacity: 2,
      status: RoomStatus.AVAILABLE,
      ownerId: owner2.id,
    },
  });

  const room4 = await prisma.room.create({
    data: {
      name: "Presidential Suite",
      description: "Luxurious suite with panoramic city views",
      price: 500.0,
      capacity: 3,
      status: RoomStatus.AVAILABLE,
      ownerId: owner2.id,
    },
  });

  const room5 = await prisma.room.create({
    data: {
      name: "Economy Room",
      description: "Budget-friendly room for solo travelers",
      price: 75.0,
      capacity: 1,
      status: RoomStatus.AVAILABLE,
      ownerId: owner2.id,
    },
  });

  const room6 = await prisma.room.create({
    data: {
      name: "Garden Villa",
      description: "Private villa with garden access",
      price: 350.0,
      capacity: 4,
      status: RoomStatus.MAINTENANCE,
      ownerId: owner1.id,
    },
  });

  console.log("✅ Created rooms");

  // Create bookings
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextMonth = new Date(today);
  nextMonth.setDate(nextMonth.getDate() + 30);

  await prisma.booking.create({
    data: {
      roomId: room1.id,
      guestId: guest1.id,
      checkIn: tomorrow,
      checkOut: nextWeek,
      totalPrice: 250.0 * 6, // 6 days
      status: BookingStatus.CONFIRMED,
    },
  });

  await prisma.booking.create({
    data: {
      roomId: room2.id,
      guestId: guest2.id,
      checkIn: new Date("2024-04-01"),
      checkOut: new Date("2024-04-05"),
      totalPrice: 180.0 * 4, // 4 days
      status: BookingStatus.PENDING,
    },
  });

  await prisma.booking.create({
    data: {
      roomId: room3.id,
      guestId: guest1.id,
      checkIn: new Date("2024-03-15"),
      checkOut: new Date("2024-03-20"),
      totalPrice: 100.0 * 5, // 5 days
      status: BookingStatus.CONFIRMED,
    },
  });

  await prisma.booking.create({
    data: {
      roomId: room4.id,
      guestId: guest2.id,
      checkIn: new Date("2024-05-01"),
      checkOut: new Date("2024-05-03"),
      totalPrice: 500.0 * 2, // 2 days
      status: BookingStatus.PENDING,
    },
  });

  await prisma.booking.create({
    data: {
      roomId: room5.id,
      guestId: guest1.id,
      checkIn: new Date("2024-02-01"),
      checkOut: new Date("2024-02-03"),
      totalPrice: 75.0 * 2, // 2 days
      status: BookingStatus.CANCELLED,
    },
  });

  console.log("✅ Created bookings");

  console.log("\n🎉 Database seeding completed successfully!");
  console.log("\n📋 Default users:");
  console.log("  Admin: admin@reservation.com / password123");
  console.log("  Owner 1: owner1@example.com / password123");
  console.log("  Owner 2: owner2@example.com / password123");
  console.log("  Guest 1: guest1@example.com / password123");
  console.log("  Guest 2: guest2@example.com / password123");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
