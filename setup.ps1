# Room Reservation System - Complete Setup Script
# This script helps you set up the entire project

Write-Host "🏨 Room Reservation System - Setup Script" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js is not installed. Please install Node.js v18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if npm is installed
Write-Host "Checking npm installation..." -ForegroundColor Yellow
if (Get-Command npm -ErrorAction SilentlyContinue) {
    $npmVersion = npm --version
    Write-Host "✅ npm is installed: v$npmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ npm is not installed. Please install npm." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 1: Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green

Write-Host ""
Write-Host "Step 2: Checking .env file..." -ForegroundColor Yellow
if (Test-Path .env) {
    Write-Host "✅ .env file exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env file not found. Creating from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "✅ .env file created. Please update it with your database credentials!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Before continuing, please:" -ForegroundColor Red
    Write-Host "   1. Open .env file" -ForegroundColor Red
    Write-Host "   2. Update DATABASE_URL with your MySQL credentials" -ForegroundColor Red
    Write-Host "   3. Update JWT_SECRET with a secure random string" -ForegroundColor Red
    Write-Host ""
    $continue = Read-Host "Have you updated the .env file? (yes/no)"
    if ($continue -ne "yes") {
        Write-Host "Please update the .env file and run this script again." -ForegroundColor Yellow
        exit 0
    }
}

Write-Host ""
Write-Host "Step 3: Generating Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Prisma client generated successfully" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Database Setup" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "Before running migrations, ensure:" -ForegroundColor Cyan
Write-Host "  1. MySQL is installed and running" -ForegroundColor Cyan
Write-Host "  2. The database 'room_reservation' exists" -ForegroundColor Cyan
Write-Host "  3. Your .env DATABASE_URL is correct" -ForegroundColor Cyan
Write-Host ""
Write-Host "To create the database, run in MySQL:" -ForegroundColor Yellow
Write-Host "  CREATE DATABASE IF NOT EXISTS room_reservation;" -ForegroundColor White
Write-Host ""
$runMigrations = Read-Host "Ready to run database migrations? (yes/no)"

if ($runMigrations -eq "yes") {
    Write-Host ""
    Write-Host "Running Prisma migrations..." -ForegroundColor Yellow
    npm run prisma:migrate
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to run migrations. Please check your database connection." -ForegroundColor Red
        Write-Host ""
        Write-Host "Common issues:" -ForegroundColor Yellow
        Write-Host "  - MySQL is not running" -ForegroundColor White
        Write-Host "  - Database credentials are incorrect" -ForegroundColor White
        Write-Host "  - Database 'room_reservation' doesn't exist" -ForegroundColor White
        exit 1
    }
    Write-Host "✅ Database migrations completed successfully" -ForegroundColor Green

    Write-Host ""
    Write-Host "Step 5: Seeding database with initial data..." -ForegroundColor Yellow
    npm run prisma:seed
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️  Failed to seed database. You can seed manually later." -ForegroundColor Yellow
    } else {
        Write-Host "✅ Database seeded successfully" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Skipping migrations. Run 'npm run prisma:migrate' when ready." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 6: Building the project..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build the project" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Project built successfully" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the development server, run:" -ForegroundColor Cyan
Write-Host "  npm run start:dev" -ForegroundColor White
Write-Host ""
Write-Host "The API will be available at:" -ForegroundColor Cyan
Write-Host "  http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Swagger documentation at:" -ForegroundColor Cyan
Write-Host "  http://localhost:3000/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "Default test credentials (after seeding):" -ForegroundColor Cyan
Write-Host "  Admin:  admin@reservation.com / password123" -ForegroundColor White
Write-Host "  Owner:  owner1@example.com / password123" -ForegroundColor White
Write-Host "  Guest:  guest1@example.com / password123" -ForegroundColor White
Write-Host ""
