# How to Start the Server

## Quick Start

1. Open PowerShell/Terminal
2. Navigate to server folder:
   ```powershell
   cd C:\Users\Gurneet\mahindra-tractor-sales\server
   ```
3. Start the server:
   ```powershell
   npm start
   ```

## What You Should See

If everything works, you'll see:
```
✅ Database connection pool created
✅ Connected to MySQL database
🚀 Server running on http://localhost:3001
📊 API endpoints available at http://localhost:3001/api
```

## Common Errors

### Error: "Access denied for user 'root'@'localhost'"
**Fix:** Check your MySQL password in `server/.env` file

### Error: "Unknown database 'mahindra_sales'"
**Fix:** Create the database first:
1. Open MySQL Workbench
2. Run: `CREATE DATABASE mahindra_sales;`
3. Import `database/schema.sql`

### Error: "Can't connect to MySQL server"
**Fix:** Start MySQL service:
```powershell
Start-Service MySQL80
```

### Error: "Cannot find module"
**Fix:** Install dependencies:
```powershell
cd server
npm install
```

## Test the Server

Once running, test in browser:
- http://localhost:3001/api/health

Should return: `{"status":"OK","message":"API is running"}`

