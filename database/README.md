# Database Setup Instructions

This directory contains the MySQL database schema and setup files for the Mahindra Tractor Sales application.

## Files

- **schema.sql** - Complete database schema with all tables
- **seed_data.sql** - Sample data for development/testing
- **config.example.js** - Database configuration template
- **setup.js** - Node.js script to set up the database (optional)

## Quick Setup

### Option 1: Using MySQL Command Line

1. **Make sure MySQL is installed and running**
   ```bash
   mysql --version
   ```

2. **Login to MySQL**
   ```bash
   mysql -u root -p
   ```

3. **Create database and run schema**
   ```sql
   CREATE DATABASE mahindra_sales;
   USE mahindra_sales;
   SOURCE database/schema.sql;
   ```

4. **(Optional) Load sample data**
   ```sql
   SOURCE database/seed_data.sql;
   ```

### Option 2: Using MySQL Workbench or phpMyAdmin

1. Open MySQL Workbench or phpMyAdmin
2. Create a new database named `mahindra_sales`
3. Select the database
4. Run the SQL from `schema.sql` file
5. (Optional) Run the SQL from `seed_data.sql` for sample data

### Option 3: Using Command Line (One-liner)

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p mahindra_sales < database/seed_data.sql
```

## Database Structure

### Tables Created:

1. **users** - Admin and salesman accounts
2. **customers** - Customer information
3. **customer_locations** - GPS location data
4. **tractors** - Tractor ownership details
5. **enquiries** - Sales enquiries
6. **follow_ups** - Follow-up reminders
7. **sales_metrics** - Monthly sales metrics

## Default Admin Account

- **Username**: `admin`
- **Password**: `admin123` (should be hashed in production)

⚠️ **Important**: Replace the password hash in `schema.sql` with a proper bcrypt hash before using in production.

## Generate Password Hash

To generate a proper bcrypt hash for passwords:

### Using Node.js:
```javascript
const bcrypt = require('bcrypt');
const hash = bcrypt.hashSync('admin123', 10);
console.log(hash);
```

### Using Online Tool:
- Visit: https://bcrypt-generator.com/
- Set rounds to 10
- Enter your password
- Copy the generated hash

## Connection String Format

```
mysql://username:password@host:port/database_name
```

Example for local:
```
mysql://root:password@localhost:3306/mahindra_sales
```

## Troubleshooting

### Error: Access denied for user
- Make sure MySQL service is running
- Check username and password
- On Windows: Start MySQL service from Services

### Error: Database already exists
- Either drop the existing database: `DROP DATABASE mahindra_sales;`
- Or modify the schema.sql to use `CREATE DATABASE IF NOT EXISTS`

### Error: Table already exists
- Drop existing tables: `DROP TABLE IF EXISTS table_name;`
- Or use `CREATE TABLE IF NOT EXISTS` (already included)

## Next Steps

1. ✅ Set up database locally
2. ✅ Test connection
3. 🔄 Create backend API to connect to database
4. 🔄 Update React app to use API instead of localStorage

## Production Deployment (GoDaddy)

When deploying to GoDaddy:

1. Log into GoDaddy cPanel
2. Go to MySQL Databases
3. Create database and user
4. Note down credentials
5. Run `schema.sql` via phpMyAdmin
6. Update production config with GoDaddy credentials

