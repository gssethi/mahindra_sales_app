# Installing PHP on Windows

## Option 1: Install XAMPP (Easiest - Recommended)

XAMPP includes PHP, MySQL, and Apache all in one package.

### Steps:

1. **Download XAMPP**:
   - Visit: https://www.apachefriends.org/download.html
   - Download XAMPP for Windows (PHP 8.x version)
   - File size: ~150MB

2. **Install XAMPP**:
   - Run the installer
   - Install to default location: `C:\xampp`
   - ⚠️ Don't install as a service (uncheck if prompted)
   - Finish installation

3. **Add PHP to PATH**:
   - Open System Properties:
     - Press `Win + R`
     - Type: `sysdm.cpl` and press Enter
   - Click "Environment Variables"
   - Under "System variables", select "Path" and click "Edit"
   - Click "New" and add: `C:\xampp\php`
   - Click "OK" on all windows

4. **Restart PowerShell/Command Prompt**

5. **Verify Installation**:
   ```bash
   php -v
   ```
   Should show PHP version

6. **Start Apache and MySQL**:
   - Open XAMPP Control Panel
   - Start Apache
   - Start MySQL

7. **Copy API to XAMPP**:
   ```bash
   # Copy entire api folder to:
   C:\xampp\htdocs\api
   ```

8. **Access API**:
   ```
   http://localhost/api/health
   ```

---

## Option 2: Install PHP Standalone

### Steps:

1. **Download PHP**:
   - Visit: https://windows.php.net/download/
   - Download: **PHP 8.x Thread Safe (TS) x64 ZIP**
   - Example: `php-8.3.x-Win32-vs16-x64.zip`

2. **Extract PHP**:
   - Extract to: `C:\php`
   - Should have files like: `php.exe`, `php.ini`, etc.

3. **Configure PHP**:
   - Copy `php.ini-development` to `php.ini`
   - Open `php.ini` and uncomment these lines:
     ```
     extension=mysqli
     extension=pdo_mysql
     extension=openssl
     extension=curl
     ```

4. **Add PHP to PATH**:
   - Open System Properties: `Win + R` → `sysdm.cpl`
   - Click "Environment Variables"
   - Under "System variables", select "Path" → "Edit"
   - Click "New" and add: `C:\php`
   - Click "OK" on all windows

5. **Restart PowerShell/Command Prompt**

6. **Verify Installation**:
   ```bash
   php -v
   ```

7. **Install MySQL Separately** (if not already installed):
   - Download MySQL: https://dev.mysql.com/downloads/installer/
   - Or use existing MySQL installation

8. **Start PHP Server**:
   ```bash
   # From project root
   php -S localhost:8000 router.php
   ```

---

## Option 3: Use Windows Subsystem for Linux (WSL)

If you have WSL installed:

```bash
# In WSL terminal
sudo apt update
sudo apt install php8.3 php8.3-mysql php8.3-xml php8.3-mbstring
composer install
php -S localhost:8000 router.php
```

---

## Quick Test After Installation

### If using XAMPP:
```bash
# Start XAMPP Control Panel
# Start Apache and MySQL
# Test in browser:
http://localhost/api/health
```

### If using Standalone PHP:
```bash
# From project root
php -S localhost:8000 router.php

# Test in browser:
http://localhost:8000/api/health
```

---

## Recommended: Use XAMPP

**Why XAMPP?**
- ✅ Includes PHP, MySQL, Apache all together
- ✅ Easy to manage via Control Panel
- ✅ No separate MySQL installation needed
- ✅ Perfect for local development
- ✅ Free and well-maintained

**Installation time**: ~5 minutes

---

## After Installation

1. **Install Composer** (for PHP dependencies):
   - Download: https://getcomposer.org/Composer-Setup.exe
   - Run installer
   - It will detect PHP automatically

2. **Install API Dependencies**:
   ```bash
   cd api
   composer install
   ```

3. **Create .env File**:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=mahindra_sales
   JWT_SECRET=local-dev-secret-key-min-32-chars
   ALLOWED_ORIGINS=http://localhost:5173,http://localhost:8000
   ```

4. **Start Server**:
   - **XAMPP**: Use `http://localhost/api/health`
   - **Standalone**: `php -S localhost:8000 router.php`

---

## Troubleshooting

### "php.ini not found"
**Solution**: Make sure you copied `php.ini-development` to `php.ini` in PHP directory

### "mysqli extension not found"
**Solution**: Uncomment `extension=mysqli` in `php.ini` file

### Port 80 already in use (XAMPP)
**Solution**: 
- Stop other web servers (IIS, other Apache instances)
- Or use a different port in XAMPP

### Can't start MySQL in XAMPP
**Solution**:
- Check if MySQL service is already running
- Stop it: `services.msc` → Stop MySQL service
- Try starting MySQL in XAMPP again

