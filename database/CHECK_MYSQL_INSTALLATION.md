# How to Check if MySQL is Installed

## ✅ Your System Status

Based on the check, **MySQL IS INSTALLED** on your system:

- **MySQL Server**: Version 8.0.44 (Community Server)
- **Location**: `C:\Program Files\MySQL\MySQL Server 8.0`
- **MySQL Workbench**: Also installed (`C:\Program Files\MySQL\MySQL Workbench 8.0`)
- **MySQL Shell**: Also installed

---

## Quick Check Methods

### Method 1: Check MySQL Version (Command Line)

If MySQL is in your PATH:
```powershell
mysql --version
```

If MySQL is NOT in PATH (like yours):
```powershell
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" --version
```

**Expected Output:**
```
mysql  Ver 8.0.44 for Win64 on x86_64 (MySQL Community Server - GPL)
```

### Method 2: Check Installation Directory

```powershell
Test-Path "C:\Program Files\MySQL"
```

**Result**: `True` means MySQL is installed

### Method 3: Check MySQL Service

```powershell
Get-Service -Name "MySQL*"
```

**Expected**: You should see a MySQL service (usually named `MySQL80`)

### Method 4: Check via MySQL Workbench

1. Open **MySQL Workbench** from Start Menu
2. If it opens, MySQL is installed
3. Check for local MySQL connections in the connection list

### Method 5: Check Windows Services

1. Press `Win + R`
2. Type `services.msc` and press Enter
3. Look for services starting with "MySQL"
4. Usually named: **MySQL80** or **MySQL**

---

## Common MySQL Installation Paths

- **MySQL Server**: `C:\Program Files\MySQL\MySQL Server 8.0\`
- **MySQL Workbench**: `C:\Program Files\MySQL\MySQL Workbench 8.0\`
- **MySQL Bin**: `C:\Program Files\MySQL\MySQL Server 8.0\bin\`

---

## Adding MySQL to PATH (Optional)

Since MySQL is not in your PATH, you can add it:

### Option 1: Add to PATH (Permanent)

1. Right-click **This PC** → **Properties**
2. Click **Advanced system settings**
3. Click **Environment Variables**
4. Under **System variables**, find `Path` and click **Edit**
5. Click **New**
6. Add: `C:\Program Files\MySQL\MySQL Server 8.0\bin`
7. Click **OK** on all windows
8. Restart PowerShell/Command Prompt

### Option 2: Use Full Path (When Needed)

```powershell
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

---

## Check if MySQL Service is Running

### Method 1: PowerShell

```powershell
Get-Service -Name "MySQL*"
```

### Method 2: Start MySQL Service (if stopped)

```powershell
Start-Service MySQL80
```

### Method 3: Via Services App

1. Press `Win + R`
2. Type `services.msc`
3. Find **MySQL80** or **MySQL**
4. Check Status (should be "Running")
5. If stopped, right-click → **Start**

---

## Next Steps

Since MySQL is installed:

1. ✅ **MySQL Server** - Installed (v8.0.44)
2. ✅ **MySQL Workbench** - Installed
3. 🔄 **Start MySQL Service** (if not running)
4. 🔄 **Create database** using MySQL Workbench or command line
5. 🔄 **Import schema.sql** file

---

## Quick Commands Reference

### Start MySQL Service
```powershell
Start-Service MySQL80
```

### Stop MySQL Service
```powershell
Stop-Service MySQL80
```

### Connect to MySQL (Full Path)
```powershell
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

### Connect to MySQL (If in PATH)
```powershell
mysql -u root -p
```

---

## If MySQL is NOT Installed

If MySQL is not installed:

### Option 1: Install MySQL Server
- Download: https://dev.mysql.com/downloads/installer/
- Choose "MySQL Installer Community"
- Follow installation wizard

### Option 2: Install XAMPP (Easier)
- Download: https://www.apachefriends.org/
- Includes MySQL + phpMyAdmin
- Easier to manage via XAMPP Control Panel

---

## Verification Checklist

- [x] MySQL Server installed (v8.0.44)
- [x] MySQL Workbench installed
- [ ] MySQL service running (check with `Get-Service MySQL*`)
- [ ] Can connect to MySQL (test with MySQL Workbench)
- [ ] Database `mahindra_sales` created
- [ ] Tables imported from `schema.sql`

---

## Troubleshooting

### MySQL Service Not Running

**Start it:**
```powershell
Start-Service MySQL80
```

**Or via Services:**
1. Win + R → `services.msc`
2. Find MySQL80 → Right-click → Start

### Can't Connect to MySQL

1. Make sure MySQL service is running
2. Check if port 3306 is available:
   ```powershell
   netstat -ano | findstr :3306
   ```
3. Try connecting via MySQL Workbench first
4. Verify root password

### MySQL Command Not Found

- Use full path: `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe`
- Or add MySQL to PATH (see above)

