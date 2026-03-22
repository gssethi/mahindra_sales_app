# Database Connection Check

## The Issue
The API is returning a 500 error, likely due to database connection failure.

## Quick Check

### 1. Is MySQL Running?
```powershell
Get-Service -Name "MySQL*"
```

If not running:
```powershell
Start-Service MySQL80
```

Or if using XAMPP:
- Open XAMPP Control Panel
- Start MySQL

### 2. Check Database Credentials

The `api/.env` file should have:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=mahindra_sales
```

**Important**: 
- If MySQL has no password, use: `DB_PASSWORD=`
- Make sure the database name matches exactly

### 3. Test Database Connection Manually

```powershell
# If MySQL is in PATH:
mysql -u root -p

# Or use full path:
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

Then check if database exists:
```sql
SHOW DATABASES;
USE mahindra_sales;
SHOW TABLES;
```

### 4. Create Database if Missing

If database doesn't exist:
```sql
CREATE DATABASE mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Import Schema

If tables don't exist:
- Use MySQL Workbench
- Or phpMyAdmin
- Import: `database/schema.sql`

## After Fixing Database

1. Restart PHP server (if needed)
2. Try login again
3. Should get proper JSON error or success message

