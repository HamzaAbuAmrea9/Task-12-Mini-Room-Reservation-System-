# 🏨 Room Reservation System API

A comprehensive backend system for managing room reservations with role-based access control.

## 📖 Overview

This is a fully functional backend API for a room reservation system that enables property owners, guests, and administrators to manage rooms and bookings efficiently. Built with NestJS, Prisma, MySQL, and Swagger documentation.

## ✨ Features

### 👨‍💼 Owner Capabilities

- Create new rooms with details (name, price, capacity, status)
- Update existing room information
- Delete their own rooms
- View all bookings for their rooms
- Confirm bookings for their rooms

### 👤 Guest Capabilities

- Browse and view available rooms
- Filter rooms by price range and capacity
- View available rooms for specific date ranges
- Make bookings by selecting check-in/check-out dates
- View their own bookings
- Cancel their bookings

### 🛡️ Admin Capabilities

- View all users (owners and guests)
- View all rooms across the platform
- View all bookings
- Monitor system-wide statistics
- Revenue reporting

### 🔒 System Features

- **Role-Based Access Control:** OWNER, GUEST, ADMIN
- **Booking Validation:** Prevents overlapping bookings
- **Availability Check:** Shows only available rooms for selected dates
- **Timestamps:** Automatic createdAt and updatedAt tracking
- **Status Management:** Track booking status (PENDING, CONFIRMED, CANCELLED)
- **JWT Authentication:** Secure token-based authentication
- **Swagger Documentation:** Interactive API documentation
- **Data Integrity:** Proper relationships and cascade deletes

## 🚀 Quick Start

### Prerequisites

- Node.js (v18+)
- MySQL (v8+)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Setup environment
# Copy .env.example to .env and update with your database credentials
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional - creates test users)
npm run prisma:seed

# Start development server
npm run start:dev
```

Server will run at: **http://localhost:3000**  
Swagger docs at: **http://localhost:3000/api/docs**

## 📊 Database Schema

### Entities

**User**

- id (UUID)
- email (unique)
- password (hashed)
- name
- role (OWNER | GUEST | ADMIN)
- createdAt, updatedAt

**Room**

- id (UUID)
- name
- description
- price (Decimal)
- capacity (Int)
- status (AVAILABLE | UNAVAILABLE | MAINTENANCE)
- ownerId (Foreign Key)
- createdAt, updatedAt

**Booking**

- id (UUID)
- roomId (Foreign Key)
- guestId (Foreign Key)
- checkIn (Date)
- checkOut (Date)
- status (PENDING | CONFIRMED | CANCELLED)
- totalPrice (Decimal)
- createdAt, updatedAt

## 🔑 Authentication

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "role": "GUEST"
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Returns JWT token to use in Authorization header:

```
Authorization: Bearer <your_token>
```

## 🏠 API Endpoints

### Rooms

**Create Room (Owner)**

```http
POST /rooms
Authorization: Bearer <owner_token>

{
  "name": "Deluxe Suite",
  "description": "Spacious suite with ocean view",
  "price": 250.00,
  "capacity": 2,
  "status": "AVAILABLE"
}
```

**Get All Rooms (Public)**

```http
GET /rooms
GET /rooms?minPrice=100&maxPrice=300
GET /rooms?minCapacity=2
GET /rooms?checkIn=2024-12-10&checkOut=2024-12-15
```

**Update Room (Owner)**

```http
PATCH /rooms/:id
Authorization: Bearer <owner_token>

{
  "price": 300.00
}
```

**Delete Room (Owner)**

```http
DELETE /rooms/:id
Authorization: Bearer <owner_token>
```

### Bookings

**Create Booking (Guest)**

```http
POST /bookings
Authorization: Bearer <guest_token>

{
  "roomId": "room-uuid",
  "checkIn": "2024-12-10",
  "checkOut": "2024-12-15"
}
```

**Get My Bookings**

```http
GET /bookings
Authorization: Bearer <token>
```

Returns bookings filtered by role:

- GUEST: Only their bookings
- OWNER: Bookings for their rooms
- ADMIN: All bookings

**Cancel Booking**

```http
PATCH /bookings/:id/cancel
Authorization: Bearer <token>
```

**Confirm Booking (Owner/Admin)**

```http
PATCH /bookings/:id/confirm
Authorization: Bearer <owner_or_admin_token>
```

### Admin

**Dashboard Statistics**

```http
GET /admin/dashboard
Authorization: Bearer <admin_token>
```

**Get All Users**

```http
GET /admin/users
Authorization: Bearer <admin_token>
```

**Get All Rooms**

```http
GET /admin/rooms
Authorization: Bearer <admin_token>
```

**Get All Bookings**

```http
GET /admin/bookings
Authorization: Bearer <admin_token>
```

**Revenue Report**

```http
GET /admin/revenue
Authorization: Bearer <admin_token>
```

## 🧪 Testing

### Test Credentials (After Seeding)

| Role  | Email                 | Password    |
| ----- | --------------------- | ----------- |
| Admin | admin@reservation.com | password123 |
| Owner | owner1@example.com    | password123 |
| Guest | guest1@example.com    | password123 |

### Using Swagger UI

1. Start the application
2. Go to http://localhost:3000/api/docs
3. Click "Authorize" button
4. Login to get a token
5. Enter token in format: `Bearer <your_token>`
6. Test all endpoints interactively

### Using Postman

1. Import `postman-collection.json`
2. Set environment variable: `base_url = http://localhost:3000`
3. Run authentication requests first
4. Tokens are automatically saved in variables
5. Test all endpoints

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run start:dev          # Start with hot-reload
npm run build              # Build for production
npm run start:prod         # Start production build

# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run migrations
npm run prisma:studio      # Open Prisma Studio GUI
npm run prisma:seed        # Seed database

# Code Quality
npm run lint               # Lint code
npm run format             # Format code
```

## 📁 Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts              # Root module
└── modules/
    ├── auth/                  # Authentication & Authorization
    │   ├── auth.controller.ts
    │   ├── auth.service.ts
    │   ├── strategies/
    │   ├── guards/
    │   └── decorators/
    ├── room/                  # Room Management
    │   ├── room.controller.ts
    │   ├── room.service.ts
    │   └── dto/
    ├── booking/               # Booking Management
    │   ├── booking.controller.ts
    │   ├── booking.service.ts
    │   └── dto/
    ├── admin/                 # Admin Dashboard
    │   ├── admin.controller.ts
    │   └── admin.service.ts
    └── prisma/                # Database
        ├── prisma.service.ts
        └── prisma.module.ts
```

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Input validation with class-validator
- SQL injection prevention (Prisma)
- CORS enabled
- Environment variable configuration

## ✅ Key Features Implemented

- ✅ Role-based access (Owner, Guest, Admin)
- ✅ Room CRUD operations with ownership validation
- ✅ Smart booking system with overlap prevention
- ✅ Advanced room filtering (price, capacity, dates)
- ✅ Booking status tracking
- ✅ Admin dashboard with statistics
- ✅ Automatic timestamps on all entities
- ✅ Complete API documentation (Swagger)
- ✅ Comprehensive error handling
- ✅ Data validation and integrity

## 🐛 Troubleshooting

### Database Connection Error

Ensure MySQL is running and credentials in `.env` are correct:

```env
DATABASE_URL="mysql://username:password@localhost:3306/room_reservation"
```

### Port Already in Use

Change port in `.env` file:

```env
PORT=3001
```

### Prisma Client Not Generated

Run:

```bash
npm run prisma:generate
```

## 📚 Documentation

- **Swagger UI**: http://localhost:3000/api/docs (Interactive API docs)
- **Postman Collection**: Import `postman-collection.json`
- **Database Schema**: See `prisma/schema.prisma`

## 🎯 Requirements Met

✅ Owners can create, update, delete rooms  
✅ Owners can view bookings for their rooms  
✅ Guests can browse and filter rooms  
✅ Guests can make and cancel bookings  
✅ Prevents overlapping bookings  
✅ Shows available rooms for date ranges  
✅ Permission validation (role-based guards)  
✅ Timestamps on all entities  
✅ Room filtering by price and capacity  
✅ Booking status tracking  
✅ Admin dashboard with full oversight  
✅ Prisma ORM integration  
✅ Swagger/Postman documentation

## 📄 License

MIT

## 👤 Author

Room Reservation System - Task 12

---

**Built with NestJS, Prisma, MySQL, and TypeScript** 🚀
