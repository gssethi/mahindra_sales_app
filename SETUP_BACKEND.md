# Backend API Setup Guide

## ✅ What's Been Created

Complete backend API server with:
- ✅ Express.js server
- ✅ MySQL database connection
- ✅ Authentication routes (login, password change)
- ✅ Customer management routes
- ✅ Enquiry management routes
- ✅ Admin routes (user management)
- ✅ Dashboard routes
- ✅ JWT authentication middleware
- ✅ Error handling

## 🚀 Quick Setup

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

This will install:
- express
- mysql2
- bcrypt
- jsonwebtoken
- cors
- dotenv

### Step 2: Create Environment File

Create `server/.env` file:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mahindra_sales

JWT_SECRET=your-secret-key-here-change-in-production
```

**Important**: Replace `your_mysql_password` with your actual MySQL root password!

### Step 3: Start the Server

```bash
cd server
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

You should see:
```
✅ Connected to MySQL database
🚀 Server running on http://localhost:3001
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/change-password` - Change password
- `GET /api/auth/verify` - Verify JWT token

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create customer
- `GET /api/customers/check-mobile/:mobile` - Check mobile exists

### Enquiries
- `GET /api/enquiries` - Get all enquiries
- `POST /api/enquiries` - Create enquiry
- `GET /api/enquiries/my-enquiries` - Get user's enquiries

### Admin (Admin only)
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create user
- `POST /api/admin/users/:id/reset-password` - Reset password

### Dashboard
- `GET /api/dashboard` - Get dashboard data

## 🧪 Test the API

### Test Login (using curl):
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

### Test Health Check:
```bash
curl http://localhost:3001/api/health
```

## ⚠️ Important Notes

1. **MySQL Password**: Make sure you update the `.env` file with your actual MySQL password
2. **JWT Secret**: Change the JWT_SECRET to a random string in production
3. **Admin Password**: The default admin password from schema.sql is `admin123` (not hashed). The API will accept it, but you should hash it properly in production.

## 🔄 Next Steps

1. ✅ Backend API created
2. 🔄 Update React app to use API (instead of localStorage)
3. 🔄 Test all endpoints
4. 🔄 Deploy to production

---

## 🐛 Troubleshooting

### Error: Cannot find module
- Run `npm install` in the `server` directory

### Error: Database connection failed
- Check MySQL service is running
- Verify database credentials in `.env`
- Make sure database `mahindra_sales` exists

### Error: Port 3001 already in use
- Change `PORT` in `.env` to a different port (e.g., 3002)

### Error: Access denied for user
- Check MySQL username and password in `.env`
- Make sure MySQL user has proper permissions

