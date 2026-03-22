# Setting Up Environment Variables

## ⚠️ Important: Database Connection Setup

The backend server needs your MySQL password to connect to the database.

## Step 1: Find Your MySQL Password

You have a few options:

### Option 1: You Set It During Installation
- If you installed MySQL yourself, you set a root password during installation
- Use that password

### Option 2: Check If No Password (Blank)
- Some MySQL installations have no password by default
- Try leaving it blank or empty string

### Option 3: Reset MySQL Password
If you forgot your password, you can reset it.

## Step 2: Update server/.env File

1. Open `server/.env` file
2. Replace `YOUR_MYSQL_PASSWORD_HERE` with your actual MySQL password

For example:
```env
DB_PASSWORD=myPassword123
```

Or if no password:
```env
DB_PASSWORD=
```

## Step 3: Test Connection

After updating the `.env` file, test the connection:

```bash
cd server
npm install
npm start
```

You should see:
```
✅ Connected to MySQL database
🚀 Server running on http://localhost:3001
```

If you see an error like "Access denied", check:
1. MySQL service is running
2. Password is correct
3. Username is correct (default is 'root')
4. Database 'mahindra_sales' exists

## Quick Test - Check MySQL Password

You can test your MySQL connection manually:

```powershell
&"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

This will prompt for your password. If it works, use that password in the `.env` file.

## Common Issues

### "Access denied for user 'root'@'localhost'"
- Wrong password in `.env` file
- Check MySQL service is running

### "Unknown database 'mahindra_sales'"
- Database doesn't exist yet
- Run `schema.sql` in MySQL Workbench first

### "Can't connect to MySQL server"
- MySQL service not running
- Start it from Services or use: `Start-Service MySQL80`

