# ✅ Next Steps - Do These in Order

## ✅ COMPLETED:
1. ✓ PHP extracted to `C:\php`
2. ✓ `php.ini` created from `php.ini-development`
3. ✓ `.env` file created in `api/` folder

---

## 🔧 STEP 1: Configure php.ini Extensions

**Open** `C:\php\php.ini` in Notepad or any text editor.

**Search** (Ctrl+F) for these lines and **remove the semicolon (`;`)** at the start:

```
Find:                    Change to:
;extension=mysqli     →  extension=mysqli
;extension=pdo_mysql  →  extension=pdo_mysql
;extension=openssl    →  extension=openssl
;extension=curl       →  extension=curl
;extension=fileinfo   →  extension=fileinfo
;extension=mbstring   →  extension=mbstring
```

**Save** the file (Ctrl+S)

---

## 📍 STEP 2: Add PHP to PATH

### Method A: Using the Script (Easiest)

1. **Right-click** on `setup-php-path.ps1`
2. Select **"Run with PowerShell"**
3. If prompted, click **"Yes"** to allow
4. **Close and reopen PowerShell**

### Method B: Manual (if script doesn't work)

1. Press `Win + X` → **System**
2. Click **"Advanced system settings"**
3. Click **"Environment Variables"**
4. Under **"System variables"**, find **"Path"** → Click **"Edit"**
5. Click **"New"** → Type: `C:\php`
6. Click **OK** on all windows
7. **Close and reopen PowerShell**

### ✅ Test:
Open **NEW** PowerShell and run:
```powershell
php -v
```
Should show PHP version!

---

## 📦 STEP 3: Install Composer

1. **Download**: https://getcomposer.org/Composer-Setup.exe

2. **Install**:
   - Run the installer
   - It will auto-detect PHP at `C:\php`
   - Click Next → Install → Finish

3. **Restart PowerShell**, then verify:
   ```powershell
   composer --version
   ```

---

## 🔧 STEP 4: Update .env File

**Edit** `api\.env` file and update:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=                    ← Put your MySQL password here (leave empty if none)
DB_NAME=mahindra_sales          ← Your database name
JWT_SECRET=local-dev-secret-key-min-32-characters-change-this-in-production
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8000
```

**Important**: Update `DB_PASSWORD` and `DB_NAME` if different!

---

## 📚 STEP 5: Install API Dependencies

Open PowerShell in project root and run:

```powershell
cd api
composer install
cd ..
```

This creates the `vendor/` folder with JWT library.

---

## 🚀 STEP 6: Start PHP Server

From project root directory:

```powershell
php -S localhost:8000 router.php
```

You should see:
```
[Sat Jan 01 12:00:00 2025] PHP 8.x.x Development Server (http://localhost:8000) started
```

**Keep this window open!**

---

## ✅ STEP 7: Test API

Open browser and visit:
```
http://localhost:8000/api/health
```

**Expected result:**
```json
{"status":"OK","message":"API is running"}
```

**If you see this, SUCCESS! 🎉**

---

## 🎯 Your API URL

Once server is running:

```
Base URL: http://localhost:8000/api
Health:   http://localhost:8000/api/health
Login:    http://localhost:8000/api/auth/login
```

---

## 📋 Quick Command Summary

```powershell
# 1. Test PHP (after adding to PATH)
php -v

# 2. Install Composer dependencies
cd api
composer install
cd ..

# 3. Start server
php -S localhost:8000 router.php

# 4. Test in browser
# http://localhost:8000/api/health
```

---

## 🆘 Troubleshooting

### "php -v" not working?
- **Close ALL PowerShell windows**
- **Open NEW PowerShell**
- Try again

### Composer not found?
- Restart PowerShell after installing Composer
- Or use: `C:\ProgramData\ComposerSetup\bin\composer.exe`

### "extension not found" errors?
- Make sure you saved `php.ini` after removing semicolons
- Check `C:\php\ext\` folder has the `.dll` files

---

## ✅ Current Status

✅ PHP extracted  
✅ php.ini created  
✅ .env file created  
⏳ Configure php.ini extensions (Step 1)  
⏳ Add PHP to PATH (Step 2)  
⏳ Install Composer (Step 3)  
⏳ Update .env (Step 4)  
⏳ Install dependencies (Step 5)  
⏳ Start server (Step 6)  
⏳ Test API (Step 7)  

**Follow the steps above in order!**

