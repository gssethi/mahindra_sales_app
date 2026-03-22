# MySQL Local Setup Instructions

## Step 1: Install MySQL

### Option A: Install MySQL Server (Recommended)

1. **Download MySQL Installer for Windows**
   - Visit: https://dev.mysql.com/downloads/installer/
   - Download "MySQL Installer for Windows" (web installer is smaller)
   - Choose: "MySQL Installer Community"

2. **Run the Installer**
   - Choose "Developer Default" or "Server only"
   - Follow installation wizard
   - **Important**: Note down the root password you set during installation
   - Complete the installation

3. **Verify Installation**
   ```powershell
   mysql --version
   ```
   If not recognized, add MySQL to PATH:
   - Usually: `C:\Program Files\MySQL\MySQL Server 8.0\bin`
   - Add to System Environment Variables

### Option B: Use XAMPP (Easier for beginners)

1. **Download XAMPP**
   - Visit: https://www.apachefriends.org/
   - Download XAMPP for Windows
   - Install it

2. **Start MySQL Service**
   - Open XAMPP Control Panel
   - Click "Start" next to MySQL
   - MySQL usually runs on port 3306
   - Default username: `root`
   - Default password: (usually empty/blank)

### Option C: Use MySQL via Docker (Advanced)

```powershell
docker run --name mysql-mahindra -e MYSQL_ROOT_PASSWORD=yourpassword -e MYSQL_DATABASE=mahindra_sales -p 3306:3306 -d mysql:8.0
```

## Step 2: Create Database

### Using Command Line:

```powershell
# Login to MySQL (use password if set)
mysql -u root -p

# Or if no password:
mysql -u root
```

Then run:
```sql
CREATE DATABASE mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mahindra_sales;
SOURCE database/schema.sql;
```

### Using MySQL Workbench:

1. **Download MySQL Workbench** (if not installed)
   - Visit: https://dev.mysql.com/downloads/workbench/

2. **Connect to MySQL**
   - Open MySQL Workbench
   - Click on your local MySQL connection
   - Enter root password

3. **Create Database**
   - Click "Create a new schema" icon
   - Name: `mahindra_sales`
   - Character set: `utf8mb4`
   - Collation: `utf8mb4_unicode_ci`
   - Click Apply

4. **Run Schema**
   - Select `mahindra_sales` database
   - File → Open SQL Script
   - Select `database/schema.sql`
   - Click Execute (⚡ icon)

### Using phpMyAdmin (if using XAMPP):

1. Start XAMPP Apache and MySQL
2. Open browser: http://localhost/phpmyadmin
3. Click "New" on left sidebar
4. Database name: `mahindra_sales`
5. Collation: `utf8mb4_unicode_ci`
6. Click "Create"
7. Select database, then click "Import" tab
8. Choose file: `database/schema.sql`
9. Click "Go"

## Step 3: Load Sample Data (Optional)

If you want sample data for testing:

```sql
USE mahindra_sales;
SOURCE database/seed_data.sql;
```

Or via MySQL Workbench/phpMyAdmin: Import `seed_data.sql`

## Step 4: Verify Setup

Check if tables were created:

```sql
USE mahindra_sales;
SHOW TABLES;
```

You should see:
- users
- customers
- customer_locations
- tractors
- enquiries
- follow_ups
- sales_metrics

## Step 5: Test Connection

### Using Node.js:

```bash
npm install mysql2
```

Create a test file `test-db.js`:
```javascript
const mysql = require('mysql2/promise');

async function test() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'your_password', // Your MySQL root password
      database: 'mahindra_sales'
    });
    console.log('✅ Connected to database!');
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log('Users count:', rows[0].count);
    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

test();
```

Run:
```bash
node test-db.js
```

## Troubleshooting

### MySQL not found in PATH
- Add MySQL bin folder to System Environment Variables
- Or use full path: `"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"`

### Access denied error
- Check if MySQL service is running (Services → MySQL80)
- Verify username/password
- Try: `mysql -u root` (no password)

### Port 3306 already in use
- Check what's using it: `netstat -ano | findstr :3306`
- Or change MySQL port in my.ini config file

### Can't connect to local MySQL
- Start MySQL service:
  ```powershell
  net start MySQL80
  ```
- Or via Services app: Start MySQL service

## Default Credentials

After fresh MySQL installation:
- **Username**: `root`
- **Password**: (the one you set during installation, or blank)

## Next Steps

Once database is set up:
1. ✅ Database created
2. 🔄 Create backend API
3. 🔄 Connect React app to API
4. 🔄 Replace localStorage with database calls

