# PHP Backend - Localhost Setup Guide

## 🚀 Quick Start for Localhost

### Option 1: Using Router Script (Recommended)

1. **Start PHP Server** (from project root directory):
   ```bash
   php -S localhost:8000 router.php
   ```

2. **API Base URL**:
   ```
   http://localhost:8000/api
   ```

3. **Test Health Endpoint**:
   ```
   http://localhost:8000/api/health
   ```

### Option 2: Using XAMPP/WAMP

1. **Copy `api/` folder** to:
   - XAMPP: `C:\xampp\htdocs\api\`
   - WAMP: `C:\wamp64\www\api\`

2. **API Base URL**:
   ```
   http://localhost/api
   ```

3. **Test Health Endpoint**:
   ```
   http://localhost/api/health
   ```

---

## 📋 Setup Steps

### Step 1: Install Composer Dependencies

```bash
cd api
composer install
```

This creates the `vendor/` folder with JWT library.

### Step 2: Create .env File

Create `api/.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mahindra_sales
JWT_SECRET=local-dev-secret-key-change-in-production-min-32-chars
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8000
```

**For XAMPP/WAMP**, update:
- `DB_PASSWORD`: Usually empty (`''`) for XAMPP, or your MySQL password
- `DB_NAME`: Your database name

### Step 3: Ensure Database is Ready

Make sure your MySQL database is running and has the schema imported:
```sql
USE mahindra_sales;
SOURCE database/schema.sql;
```

### Step 4: Create Uploads Directory

```bash
# On Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "api\uploads\tractors"

# On Linux/Mac
mkdir -p api/uploads/tractors
```

### Step 5: Start PHP Server

**Option A: Using router.php (Recommended)**
```bash
# From project root
php -S localhost:8000 router.php
```

**Option B: Direct from api folder**
```bash
# From api directory
cd api
php -S localhost:8000
# Then access: http://localhost:8000/api/auth/login (note the /api prefix needed)
```

**Option C: XAMPP/WAMP**
- Start Apache and MySQL from XAMPP/WAMP control panel
- Access: `http://localhost/api/health`

---

## 🔗 API URLs on Localhost

### Using router.php (localhost:8000)
```
Base URL: http://localhost:8000/api

Health Check: http://localhost:8000/api/health
Login: http://localhost:8000/api/auth/login
Dashboard: http://localhost:8000/api/dashboard
Customers: http://localhost:8000/api/customers
```

### Using XAMPP/WAMP (localhost)
```
Base URL: http://localhost/api

Health Check: http://localhost/api/health
Login: http://localhost/api/auth/login
Dashboard: http://localhost/api/dashboard
Customers: http://localhost/api/customers
```

---

## 🎯 Frontend Configuration

Update your React app `.env` file for localhost:

### If using router.php (port 8000):
```env
VITE_API_URL=http://localhost:8000/api
```

### If using XAMPP/WAMP (port 80):
```env
VITE_API_URL=http://localhost/api
```

---

## ✅ Testing Checklist

1. **Test PHP Server is Running**:
   ```bash
   curl http://localhost:8000/api/health
   ```
   Should return: `{"status":"OK","message":"API is running"}`

2. **Test in Browser**:
   - Open: `http://localhost:8000/api/health`
   - Should see JSON response

3. **Test Login** (using curl):
   ```bash
   curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d "{\"username\":\"admin\",\"password\":\"your-password\"}"
   ```

4. **Check Database Connection**:
   - Verify MySQL is running
   - Check `.env` file has correct credentials
   - Test database connection in PHP

---

## 🐛 Troubleshooting

### "Class not found" error
**Solution**: Run `composer install` in `api/` directory

### "PDO connection failed"
**Solution**: 
- Check MySQL is running
- Verify `.env` file credentials
- Test MySQL connection: `mysql -u root -p`

### "404 Route not found"
**Solution**: 
- Make sure you're using `/api/` prefix in URLs
- Verify `router.php` is in project root (if using Option 1)
- Check file permissions

### Port already in use
**Solution**: Use a different port:
```bash
php -S localhost:8001 router.php
```

---

## 📝 Quick Commands

```bash
# Start server (from project root)
php -S localhost:8000 router.php

# Install dependencies
cd api && composer install && cd ..

# Test health endpoint
curl http://localhost:8000/api/health

# Or open in browser
# http://localhost:8000/api/health
```

---

## 🎉 You're Ready!

Once the server is running, your API will be available at:
- **Using router.php**: `http://localhost:8000/api`
- **Using XAMPP**: `http://localhost/api`

Update your React frontend `.env` file accordingly and you're good to go! 🚀

