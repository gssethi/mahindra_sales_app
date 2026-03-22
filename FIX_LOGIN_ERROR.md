# Fixing Login JSON Error

## Problem
"Failed to execute 'json' on 'Response': Unexpected end of JSON input"

This happens when the API returns an empty response or non-JSON content (like a PHP error page).

## Most Likely Causes

### 1. Database Connection Failed
- MySQL service not running
- Wrong database credentials in `api/.env`
- Database doesn't exist

### 2. JWT Library Not Loading
- `vendor/` folder missing
- Composer dependencies not installed

## Quick Fixes

### Step 1: Check MySQL is Running
```powershell
Get-Service -Name "MySQL*"
```

If not running:
```powershell
Start-Service MySQL80
```

### Step 2: Verify Database Credentials
Check `api/.env` file has correct:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=mahindra_sales
```

### Step 3: Test Database Connection
Try connecting manually:
```powershell
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

### Step 4: Check if Database Exists
```sql
SHOW DATABASES;
USE mahindra_sales;
SHOW TABLES;
```

### Step 5: Verify Composer Dependencies
```powershell
cd api
composer install
```

Make sure `api/vendor/` folder exists.

## Testing

After fixing, test the login endpoint:
```powershell
curl.exe -X POST http://localhost:8000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"gurneetsethi\",\"password\":\"yourpassword\"}'
```

Should return JSON response, not empty.

## Browser Console

Check browser DevTools → Network tab:
1. Find the login request
2. Check Response tab - should show JSON, not empty
3. Check if status is 500 (server error) or 200 (success)

