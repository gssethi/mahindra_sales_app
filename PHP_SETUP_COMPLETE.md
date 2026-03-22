# PHP Setup Status - Ready for Next Steps! ✅

## ✅ What's Already Done

1. **PHP 8.5.1 Installed** ✓
   - Location: `C:\php`
   - All required extensions loaded:
     - ✓ mysqli
     - ✓ pdo_mysql
     - ✓ openssl
     - ✓ curl
     - ✓ fileinfo
     - ✓ mbstring

2. **PHP.ini Configured** ✓
   - All extensions enabled

3. **.env File** ✓
   - Already exists in `api/` folder

## 🔄 What's Next

### Step 1: Add PHP to PATH (Optional but Recommended)

**Option A: Manual Method**
1. Press `Win + X` → System
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "User variables" (top section), select "Path" → "Edit"
5. Click "New" and add: `C:\php`
6. Click OK on all windows
7. **Close and reopen PowerShell** (important!)

**Option B: Use Script**
Run the provided script:
```powershell
.\add-php-to-path.ps1
```
Then close and reopen PowerShell.

**Verify PATH works:**
```powershell
php -v
```
Should show PHP 8.5.1

**Note:** For now, you can use the full path: `C:\php\php.exe` instead of `php`

---

### Step 2: Install Composer

1. **Download Composer:**
   - Visit: https://getcomposer.org/Composer-Setup.exe
   - Or run: `start https://getcomposer.org/Composer-Setup.exe`

2. **Run Installer:**
   - The installer will auto-detect PHP at `C:\php`
   - If not detected, browse to `C:\php\php.exe`
   - Install to default location
   - Finish installation

3. **Verify Installation:**
   - Close and reopen PowerShell
   - Run: `composer --version`
   - Should show Composer version

---

### Step 3: Install PHP Dependencies

Once Composer is installed, run:

```powershell
cd api
composer install
cd ..
```

This will:
- Create `api/vendor/` folder
- Install JWT library (firebase/php-jwt)

---

### Step 4: Ensure MySQL is Running

Make sure your MySQL database is running:
- If using XAMPP: Start MySQL from XAMPP Control Panel
- If using standalone MySQL: Ensure MySQL service is running

---

### Step 5: Start PHP Server

**Option A: Using Full Path (Works Now)**
```powershell
# From project root directory
C:\php\php.exe -S localhost:8000 router.php
```

**Option B: After Adding to PATH (Requires New Shell)**
```powershell
# From project root directory
php -S localhost:8000 router.php
```

---

### Step 6: Test the API

Open browser and visit:
```
http://localhost:8000/api/health
```

Should return:
```json
{"status":"OK","message":"API is running"}
```

---

## 🚀 Quick Commands Summary

```powershell
# 1. Install dependencies (after Composer is installed)
cd api
composer install
cd ..

# 2. Start server (using full path - works now)
C:\php\php.exe -S localhost:8000 router.php

# 3. Test API
# Open browser: http://localhost:8000/api/health
```

---

## 📝 Notes

- **PHP PATH**: If you haven't added to PATH yet, you can use `C:\php\php.exe` for all commands
- **Composer**: Required for installing PHP dependencies (JWT library)
- **MySQL**: Must be running for the API to work
- **Port**: If port 8000 is busy, use: `C:\php\php.exe -S localhost:8001 router.php`

---

## ✅ Current Status

- [x] PHP installed and working
- [x] Extensions configured
- [x] .env file exists
- [ ] PHP added to PATH (optional - can use full path)
- [ ] Composer installed
- [ ] Dependencies installed
- [ ] MySQL running
- [ ] Server started

---

## 🎯 Next Immediate Action

**Install Composer** → Then run `composer install` in the `api` folder

