# Quick PHP Setup Steps - Do These Now!

## ✅ Step 1: php.ini Created (Done!)
I've created `php.ini` for you.

## 🔧 Step 2: Configure php.ini Extensions

1. **Open** `C:\php\php.ini` in Notepad (or any text editor)

2. **Search** for these lines (use Ctrl+F):
   ```
   ;extension=mysqli
   ;extension=pdo_mysql
   ;extension=openssl
   ;extension=curl
   ;extension=fileinfo
   ;extension=mbstring
   ```

3. **Remove the semicolon (`;`)** at the start of each line:
   ```
   extension=mysqli
   extension=pdo_mysql
   extension=openssl
   extension=curl
   extension=fileinfo
   extension=mbstring
   ```

4. **Save** the file (Ctrl+S)

---

## 📍 Step 3: Add PHP to PATH

### Option A: Using PowerShell Script (Run as Admin)
1. Right-click on `setup-php-path.ps1` 
2. Select "Run with PowerShell" as Administrator
3. Close and reopen PowerShell

### Option B: Manual Method
1. Press `Win + X` → **System**
2. Click **"Advanced system settings"** (on the right)
3. Click **"Environment Variables"** button
4. Under **"System variables"**, find **"Path"** and click **"Edit"**
5. Click **"New"** and type: `C:\php`
6. Click **OK** on all windows
7. **Close and reopen PowerShell**

### Verify:
Open NEW PowerShell and run:
```powershell
php -v
```
Should show PHP version!

---

## 📦 Step 4: Install Composer

1. **Download**: https://getcomposer.org/Composer-Setup.exe

2. **Run the installer**:
   - It will auto-detect PHP at `C:\php`
   - Click Next → Install → Finish

3. **Verify** (restart PowerShell first):
   ```powershell
   composer --version
   ```

---

## 🔧 Step 5: Configure API .env File

Create file: `api/.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=mahindra_sales
JWT_SECRET=local-dev-secret-key-min-32-characters-change-this
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8000
```

**Update**:
- `DB_PASSWORD`: Your MySQL password (leave empty if none: `DB_PASSWORD=`)
- `DB_NAME`: Your database name

---

## 📚 Step 6: Install API Dependencies

From project root:
```powershell
cd api
composer install
cd ..
```

This creates `vendor/` folder with JWT library.

---

## 🚀 Step 7: Test PHP Server

From project root:
```powershell
php -S localhost:8000 router.php
```

Open browser: `http://localhost:8000/api/health`

Should see:
```json
{"status":"OK","message":"API is running"}
```

---

## ✅ Checklist

- [ ] Configured `php.ini` extensions (removed `;` from extension lines)
- [ ] Added `C:\php` to PATH
- [ ] Verified `php -v` works (in NEW PowerShell)
- [ ] Installed Composer
- [ ] Created `api/.env` file
- [ ] Ran `composer install` in `api/` folder
- [ ] Started server: `php -S localhost:8000 router.php`
- [ ] Tested: `http://localhost:8000/api/health`

---

## 🆘 If Something Fails

### "php -v" still not working?
- Close ALL PowerShell windows
- Open NEW PowerShell
- Try again

### "extension not found" errors?
- Make sure you saved `php.ini` after uncommenting extensions
- Check extensions exist in `C:\php\ext\` folder

### "Composer not found"?
- Restart PowerShell after installing Composer
- Or use full path: `C:\ProgramData\ComposerSetup\bin\composer.exe`

