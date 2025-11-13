# CRM Platform - Complete Setup Guide

This guide will walk you through setting up the CRM Platform from scratch.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Backend Configuration](#backend-configuration)
4. [Frontend Configuration](#frontend-configuration)
5. [Database Setup](#database-setup)
6. [Running the Application](#running-the-application)
7. [Troubleshooting](#troubleshooting)
8. [Production Deployment](#production-deployment)

---

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js** (v16.0.0 or higher)
  - Download from: https://nodejs.org/
  - Verify installation: `node --version`

- **npm** (comes with Node.js) or **yarn**
  - Verify installation: `npm --version`

### Optional (for production)
- **PostgreSQL** (v12 or higher)
  - Download from: https://www.postgresql.org/download/

- **Git** (for version control)
  - Download from: https://git-scm.com/

---

## Initial Setup

### 1. Clone or Download the Repository

**Option A: Using Git**
```bash
git clone <repository-url>
cd crm_dashboard
```

**Option B: Download ZIP**
- Download the ZIP file from the repository
- Extract to your desired location
- Open terminal in the extracted folder

### 2. Verify Project Structure

Ensure you have the following structure:
```
crm_dashboard/
├── backend/
├── frontend/
├── README.md
└── SETUP_GUIDE.md (this file)
```

---

## Backend Configuration

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

This will install all required packages including:
- Express
- Prisma
- bcrypt
- jsonwebtoken
- And other dependencies

### Step 2: Configure Environment Variables

```bash
# Create .env file from example
cp .env.example .env
```

Edit `.env` file with your preferred editor:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
HOST=localhost

# Database Configuration (SQLite for development)
DATABASE_URL="file:./dev.db"

# For PostgreSQL (production), use:
# DATABASE_URL="postgresql://username:password@localhost:5432/crm_db?schema=public"

# JWT Configuration - CHANGE THESE IN PRODUCTION!
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key
JWT_REFRESH_EXPIRE=30d

# Security
BCRYPT_ROUNDS=12

# CORS - Update for production
CORS_ORIGIN=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Important Security Notes:**
- ⚠️ **Always change JWT_SECRET in production!**
- ⚠️ Use strong, random strings for secrets
- ⚠️ Never commit .env files to version control

### Step 3: Generate Prisma Client

```bash
npm run prisma:generate
```

This generates the Prisma Client based on your schema.

### Step 4: Run Database Migrations

```bash
npm run prisma:migrate
```

When prompted for migration name, enter something like:
```
initial_schema
```

This creates the database tables.

### Step 5: Seed Database (Optional but Recommended)

```bash
npm run seed
```

This will:
- Create a demo user account
- Add sample contacts (5 contacts)
- Create sample meetings (3 meetings)
- Generate sample follow-ups (5 follow-ups)

**Demo Credentials:**
- Email: `demo@crm.com`
- Password: `demo1234`

---

## Frontend Configuration

### Step 1: Navigate to Frontend Directory

```bash
cd ../frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs:
- React
- React Router
- TailwindCSS
- Axios
- And other dependencies

### Step 3: Configure Environment (Optional)

Create `.env` file if you need to customize the API URL:

```bash
# Create .env file
touch .env
```

Add the following (only if backend is not on localhost:5000):

```env
VITE_API_URL=http://localhost:5000/api
```

**Note:** By default, Vite proxy is configured in `vite.config.js`, so this is usually not needed for development.

---

## Database Setup

### Development (SQLite)

SQLite is configured by default and requires no additional setup. The database file will be created automatically at `backend/dev.db`.

### Production (PostgreSQL)

#### 1. Install PostgreSQL

Follow instructions for your operating system:
- **macOS**: `brew install postgresql`
- **Ubuntu/Debian**: `sudo apt-get install postgresql`
- **Windows**: Download installer from postgresql.org

#### 2. Create Database

```bash
# Log into PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE crm_db;

# Create user (optional)
CREATE USER crm_user WITH PASSWORD 'your_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE crm_db TO crm_user;

# Exit
\q
```

#### 3. Update Configuration

Edit `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"  // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

Edit `backend/.env`:

```env
DATABASE_URL="postgresql://crm_user:your_password@localhost:5432/crm_db?schema=public"
```

#### 4. Run Migrations

```bash
cd backend
npm run prisma:migrate
npm run seed  # Optional: add demo data
```

---

## Running the Application

### Development Mode

You need TWO terminal windows/tabs:

#### Terminal 1: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
🚀 CRM Backend Server running on port 5000
📊 Environment: development
🔗 API: http://localhost:5000
```

#### Terminal 2: Start Frontend

```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Access the Application

1. Open your browser
2. Navigate to: `http://localhost:3000`
3. Login with demo credentials:
   - Email: `demo@crm.com`
   - Password: `demo1234`

Or register a new account!

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: "Module not found" errors

**Solution:**
```bash
# Delete node_modules and reinstall
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

#### Issue: "Port 5000 already in use"

**Solution 1:** Kill the process using port 5000
```bash
# On macOS/Linux
lsof -ti:5000 | xargs kill -9

# On Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

**Solution 2:** Change the port in `backend/.env`
```env
PORT=5001
```

#### Issue: "Prisma Client did not initialize yet"

**Solution:**
```bash
cd backend
npm run prisma:generate
```

#### Issue: Database connection errors

**Solution:**
```bash
# Check DATABASE_URL in .env
# Ensure database file/server is accessible
# Try regenerating Prisma client
npm run prisma:generate
npm run prisma:migrate
```

#### Issue: CORS errors in browser console

**Solution:**
Check `backend/.env`:
```env
CORS_ORIGIN=http://localhost:3000
```

Ensure it matches your frontend URL.

#### Issue: "JWT malformed" or authentication errors

**Solution:**
- Clear browser local storage:
  - Open browser DevTools (F12)
  - Go to Application > Local Storage
  - Clear all items
- Try logging in again

---

## Production Deployment

### Backend Deployment (Example: VPS/Cloud Server)

#### 1. Prepare Server

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Install process manager
sudo npm install -g pm2
```

#### 2. Configure Production Environment

```bash
# Clone repository
git clone <repository-url>
cd crm_dashboard/backend

# Install dependencies
npm install --production

# Create production .env
nano .env
```

Update `.env` for production:
```env
NODE_ENV=production
PORT=5000
DATABASE_URL="postgresql://user:pass@localhost:5432/crm_db?schema=public"
JWT_SECRET=<generate-strong-random-string>
JWT_REFRESH_SECRET=<generate-strong-random-string>
CORS_ORIGIN=https://your-domain.com
```

#### 3. Setup Database

```bash
# Update schema to use PostgreSQL
nano prisma/schema.prisma
# Change provider to "postgresql"

# Run migrations
npm run prisma:migrate
```

#### 4. Start with PM2

```bash
pm2 start src/server.js --name crm-backend
pm2 save
pm2 startup
```

#### 5. Setup Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Frontend Deployment (Example: Vercel/Netlify)

#### Option 1: Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Set environment variable in Vercel dashboard:
```
VITE_API_URL=https://api.your-domain.com/api
```

#### Option 2: Build and Deploy Static Files

```bash
cd frontend

# Build
npm run build

# This creates a 'dist' folder
# Upload contents to your static host (Netlify, Vercel, S3, etc.)
```

---

## Testing the Installation

### 1. Health Check

```bash
curl http://localhost:5000/health
```

Should return:
```json
{"status":"ok","timestamp":"2024-01-01T00:00:00.000Z"}
```

### 2. Test Registration

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test1234",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### 3. Test Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@crm.com",
    "password": "demo1234"
  }'
```

---

## Next Steps

After setup is complete:

1. ✅ Login with demo account
2. ✅ Explore the dashboard
3. ✅ Create a test contact
4. ✅ Schedule a test meeting
5. ✅ Create a follow-up
6. ✅ Test voice input feature
7. ✅ Read the full documentation in README.md
8. ✅ Review API documentation in API_DOCUMENTATION.md

---

## Support

If you encounter issues not covered in this guide:

1. Check the main README.md
2. Review API_DOCUMENTATION.md
3. Check console logs for errors
4. Verify all environment variables are set correctly
5. Ensure all dependencies are installed

---

## Security Checklist for Production

Before deploying to production:

- [ ] Change all default secrets in .env
- [ ] Use strong, random JWT secrets (at least 32 characters)
- [ ] Enable HTTPS/SSL
- [ ] Update CORS_ORIGIN to your production domain
- [ ] Use PostgreSQL instead of SQLite
- [ ] Enable database backups
- [ ] Review and adjust rate limits
- [ ] Set up error monitoring
- [ ] Configure proper logging
- [ ] Implement regular security updates
- [ ] Use environment variables for all sensitive data
- [ ] Never commit .env files to version control

---

**Congratulations! Your CRM Platform is now set up and ready to use!** 🎉
