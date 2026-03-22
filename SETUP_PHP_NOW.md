# PHP Setup Steps - Next Actions

## Step 1: Add PHP to PATH (Environment Variables)

### Using PowerShell (as Administrator):
1. Open PowerShell as Administrator:
   - Right-click Start → Windows PowerShell (Admin)

2. Run these commands:
   ```powershell
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\php", [EnvironmentVariableTarget]::Machine)
   ```

3. Close and reopen PowerShell/Command Prompt

4. Verify:
   ```powershell
   php -v
   ```

### OR Manual Method:
1. Press `Win + X` → System
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "System variables", find "Path" and click "Edit"
5. Click "New" and add: `C:\php`
6. Click OK on all windows
7. Close and reopen PowerShell

---

## Step 2: Configure php.ini

1. Navigate to `C:\php` folder

2. Find `php.ini-development` file

3. Copy it and rename to `php.ini`

4. Open `php.ini` in a text editor (Notepad++ recommended)

5. Search for these lines and remove the `;` at the start to uncomment them:
   ```
   extension=mysqli
   extension=pdo_mysql
   extension=openssl
   extension=curl
   extension=fileinfo
   extension=mbstring
   ```

6. Save the file

---

## Step 3: Install Composer (Required for JWT library)

1. Download Composer-Setup.exe:
   - Visit: https://getcomposer.org/Composer-Setup.exe

2. Run the installer
   - It will auto-detect PHP at `C:\php`
   - Install to default location
   - Finish installation

3. Verify:
   ```powershell
   composer --version
   ```

---

## Step 4: Install API Dependencies

```powershell
cd api
composer install
cd ..
```

This will create the `vendor/` folder with JWT library.

---

## Step 5: Create .env File

Create file `api/.env` with this content:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mahindra_sales
JWT_SECRET=local-dev-secret-key-change-in-production-min-32-characters-long
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8000
```

**Update**:
- `DB_PASSWORD`: Your MySQL password (leave empty if no password: `DB_PASSWORD=`)
- `DB_NAME`: Your database name

---

## Step 6: Test PHP Installation

Open NEW PowerShell window and run:
```powershell
php -v
```

Should show PHP version info.

---

## Step 7: Start PHP Server

From project root directory:
```powershell
php -S localhost:8000 router.php
```

---

## Step 8: Test API

Open browser and visit:
```
http://localhost:8000/api/health
```

Should return:
```json
{"status":"OK","message":"API is running"}
```

---

## Troubleshooting

### "php -v" still not working after adding to PATH
**Solution**: 
- Close ALL PowerShell/Command Prompt windows
- Open NEW window
- Try again

### "extension not found" errors
**Solution**: 
- Make sure you uncommented the extension lines in `php.ini`
- Check extensions exist in `C:\php\ext\` folder

### Composer not found
**Solution**: 
- Restart PowerShell after installing Composer
- Or add Composer to PATH manually: `C:\ProgramData\ComposerSetup\bin`

