# Quick Start Guide - PHP Backend (After System Restart)

## Prerequisites Checklist

- [ ] PHP installed and in PATH (`php -v` works)
- [ ] Composer installed (`composer --version` works)
- [ ] MySQL running (XAMPP Control Panel or MySQL Service)
- [ ] `.env` file exists in `api/` folder with correct credentials
- [ ] Dependencies installed (`api/vendor/` folder exists)

---

## Quick Start Commands

### 1. Install Dependencies (First time only)
```powershell
cd api
composer install
cd ..
```

### 2. Start PHP Server
```powershell
# From project root directory
php -S localhost:8000 router.php
```

### 3. Test API
Open browser: `http://localhost:8000/api/health`

Should return: `{"status":"OK","message":"API is running"}`

---

## If PHP is Not Installed

### Option A: Install XAMPP (Recommended)
1. Download: https://www.apachefriends.org/download.html
2. Install XAMPP (includes PHP + MySQL + Apache)
3. Add `C:\xampp\php` to System PATH
4. Restart PowerShell
5. Verify: `php -v`

### Option B: Install Standalone PHP
1. Download: https://windows.php.net/download/
2. Extract to `C:\php`
3. Copy `php.ini-development` to `php.ini`
4. Uncomment extensions in `php.ini`:
   - `extension=mysqli`
   - `extension=pdo_mysql`
   - `extension=openssl`
   - `extension=curl`
5. Add `C:\php` to System PATH
6. Restart PowerShell
7. Verify: `php -v`

---

## If Composer is Not Installed

1. Download: https://getcomposer.org/Composer-Setup.exe
2. Run installer (auto-detects PHP)
3. Restart PowerShell
4. Verify: `composer --version`

---

## Troubleshooting

### "php: command not found"
**Solution**: PHP not in PATH. Add PHP directory to System Environment Variables PATH.

### "composer: command not found"
**Solution**: Composer not installed. Install from https://getcomposer.org/

### "Class not found" error when starting server
**Solution**: Run `cd api && composer install` to install dependencies.

### "PDO connection failed"
**Solution**: 
- Check MySQL is running
- Verify `.env` file has correct DB credentials
- Test MySQL: `mysql -u root -p`

### Port 8000 already in use
**Solution**: Use different port:
```powershell
php -S localhost:8001 router.php
```

---

## All Done? ✅

Once server is running:
- API Base URL: `http://localhost:8000/api`
- Health Check: `http://localhost:8000/api/health`
- Update React frontend `.env` to use: `VITE_API_URL=http://localhost:8000/api`

