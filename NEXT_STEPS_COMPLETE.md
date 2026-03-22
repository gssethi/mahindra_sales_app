# ✅ Setup Complete - Next Steps!

## 🎉 Everything is Ready!

### ✅ What's Done:
- [x] PHP 8.5.1 installed and configured
- [x] All PHP extensions loaded
- [x] Composer dependencies installed (JWT library)
- [x] PHP server running on port 8000
- [x] API health check working
- [x] Frontend configured to use PHP API

---

## 🚀 How to Run Your Full Application

### Step 1: Make Sure PHP Server is Running

**Check if server is running:**
```powershell
netstat -ano | findstr :8000
```

**If not running, start it:**
```powershell
# From project root
C:\php\php.exe -S localhost:8000 router.php
```

**Keep this terminal open!** The server needs to keep running.

---

### Step 2: Start Your React Frontend

**Open a NEW terminal/PowerShell window** and run:

```powershell
# From project root
npm install
npm run dev
```

This will:
- Install frontend dependencies (if not already installed)
- Start the React development server on `http://localhost:5173`
- Automatically open your browser

---

### Step 3: Access Your Application

- **Frontend**: `http://localhost:5173`
- **API**: `http://localhost:8000/api`
- **Health Check**: `http://localhost:8000/api/health`

---

## 📋 Quick Commands Reference

### Start PHP Server (Terminal 1)
```powershell
C:\php\php.exe -S localhost:8000 router.php
```

### Start React Frontend (Terminal 2)
```powershell
npm run dev
```

### Test API
```powershell
curl.exe http://localhost:8000/api/health
```

---

## ⚙️ Configuration

### Frontend API URL
- **File**: `.env` (root directory)
- **Value**: `VITE_API_URL=http://localhost:8000/api`
- ✅ Already configured!

### Vite Proxy
- **File**: `vite.config.js`
- **Proxy**: `/api` → `http://localhost:8000`
- ✅ Already updated!

---

## 🗄️ Database Setup (If Not Done Yet)

Make sure your MySQL database is set up:

1. **Start MySQL Service:**
   ```powershell
   Start-Service MySQL80
   ```

2. **Create Database** (if not exists):
   - Use MySQL Workbench
   - Or command line:
     ```sql
     CREATE DATABASE mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
     ```

3. **Import Schema:**
   - Open MySQL Workbench
   - Connect to your database
   - Run: `database/schema.sql`

4. **Check `.env` file in `api/` folder:**
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=mahindra_sales
   JWT_SECRET=your-secret-key
   ```

---

## 🧪 Testing Your Setup

### 1. Test API Health
```powershell
curl.exe http://localhost:8000/api/health
```
Expected: `{"status":"OK","message":"API is running"}`

### 2. Test Frontend
- Open: `http://localhost:5173`
- Should see login page
- Try logging in (if you have users in database)

### 3. Test Login Endpoint
```powershell
curl.exe -X POST http://localhost:8000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"admin\",\"password\":\"yourpassword\"}'
```

---

## 🐛 Troubleshooting

### Frontend Can't Connect to API
- **Check**: PHP server is running (`netstat -ano | findstr :8000`)
- **Check**: `.env` file has correct URL
- **Check**: Browser console for CORS errors

### "Database connection failed"
- **Check**: MySQL service is running
- **Check**: `api/.env` has correct database credentials
- **Check**: Database `mahindra_sales` exists

### "401 Unauthorized" or "Token invalid"
- **Check**: JWT library is installed (`api/vendor` folder exists)
- **Check**: `api/.env` has `JWT_SECRET` set
- **Solution**: Run `cd api && composer install`

### Port 8000 Already in Use
- **Solution**: Use different port:
  ```powershell
  C:\php\php.exe -S localhost:8001 router.php
  ```
- **Update**: `.env` file to `VITE_API_URL=http://localhost:8001/api`

---

## 📁 Project Structure

```
mahindra-tractor-sales/
├── api/                    # PHP Backend
│   ├── vendor/            # ✅ Composer dependencies
│   ├── routes/            # API endpoints
│   ├── config/            # Database & config
│   └── .env               # Database credentials
├── src/                   # React Frontend
│   ├── pages/            # React pages
│   └── services/         # API service
├── .env                   # ✅ Frontend API URL
└── vite.config.js         # ✅ Updated proxy
```

---

## 🎯 You're All Set!

1. ✅ **PHP Backend**: Running on port 8000
2. ✅ **Dependencies**: Installed
3. ✅ **Frontend Config**: Updated
4. 🔄 **Next**: Start React frontend with `npm run dev`

---

## 💡 Pro Tips

- **Keep PHP server running** in one terminal
- **Run React dev server** in another terminal
- **Use browser DevTools** to see API calls
- **Check PHP server terminal** for API logs
- **Use MySQL Workbench** to manage database

---

## 🚀 Ready to Code!

Your development environment is fully set up. Start building! 🎉

