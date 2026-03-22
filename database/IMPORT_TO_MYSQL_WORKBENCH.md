# How to Import schema.sql into MySQL Workbench

## Step-by-Step Instructions

### Method 1: Using SQL Script Import (Recommended)

#### Step 1: Open MySQL Workbench
1. Launch MySQL Workbench on your computer
2. Connect to your local MySQL server
   - Double-click on your local MySQL connection (usually named "Local instance MySQL80" or similar)
   - Enter your root password if prompted
   - Click "OK"

#### Step 2: Create the Database
1. In the Query tab, type the following:
   ```sql
   CREATE DATABASE IF NOT EXISTS mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Select this line and click the ⚡ (Execute) button or press `Ctrl+Enter`
3. You should see a success message

#### Step 3: Select the Database
1. In the left sidebar (Navigator), click the refresh icon 🔄 next to "Schemas"
2. You should see `mahindra_sales` database appear
3. Double-click on `mahindra_sales` to select it (it will be bold when selected)
4. Or run: `USE mahindra_sales;` in the query tab

#### Step 4: Open the SQL File
1. Go to **File** → **Open SQL Script...** (or press `Ctrl+O`)
2. Navigate to your project folder: `mahindra-tractor-sales/database/`
3. Select `schema.sql`
4. Click "Open"

#### Step 5: Review the Script
- The SQL file will open in a new tab
- Make sure you see the SQL statements (CREATE TABLE, etc.)
- Verify that the database is selected (check the dropdown next to "mahindra_sales" in the query tab)

#### Step 6: Execute the Script
1. Click the ⚡ **Execute** button (or press `Ctrl+Shift+Enter`)
2. Or go to **Query** → **Execute (All or Selection)**
3. Wait for execution to complete
4. Check the output panel at the bottom for any errors

#### Step 7: Verify Tables Were Created
1. In the left sidebar, expand the `mahindra_sales` database
2. Expand "Tables"
3. You should see all 7 tables:
   - users
   - customers
   - customer_locations
   - tractors
   - enquiries
   - follow_ups
   - sales_metrics

---

### Method 2: Copy-Paste SQL Script

#### Step 1: Open schema.sql
1. Open `schema.sql` in any text editor (Notepad++, VS Code, etc.)
2. Select all content (`Ctrl+A`)
3. Copy it (`Ctrl+C`)

#### Step 2: Open MySQL Workbench
1. Connect to your MySQL server
2. Create database (if not exists):
   ```sql
   CREATE DATABASE IF NOT EXISTS mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE mahindra_sales;
   ```
3. Click Execute ⚡

#### Step 3: Paste and Execute
1. In the Query tab, paste the copied SQL (`Ctrl+V`)
2. Make sure `mahindra_sales` is selected in the database dropdown
3. Click Execute ⚡ (or `Ctrl+Shift+Enter`)
4. Verify tables were created

---

### Method 3: Using Command Line (Alternative)

If MySQL Workbench gives you issues, you can use command line:

1. Open PowerShell or Command Prompt
2. Navigate to your project folder:
   ```powershell
   cd C:\Users\Gurneet\mahindra-tractor-sales
   ```
3. Login to MySQL:
   ```powershell
   mysql -u root -p
   ```
4. Create database and import:
   ```sql
   CREATE DATABASE mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE mahindra_sales;
   SOURCE database/schema.sql;
   ```

---

## Troubleshooting

### Issue: "Error Code: 1049 - Unknown database 'mahindra_sales'"
**Solution:**
- Make sure you've created the database first
- Run: `CREATE DATABASE mahindra_sales;`
- Then select it before running schema.sql

### Issue: "Error Code: 1050 - Table already exists"
**Solution:**
- The tables already exist
- Either drop them first:
  ```sql
  DROP DATABASE mahindra_sales;
  CREATE DATABASE mahindra_sales;
  USE mahindra_sales;
  ```
- Or the schema.sql uses `CREATE TABLE IF NOT EXISTS` so it's safe to run again

### Issue: "Access denied for user"
**Solution:**
- Check your MySQL username and password
- Make sure MySQL service is running
- Try connecting with `mysql -u root -p` to test

### Issue: "Cannot read SQL file"
**Solution:**
- Make sure the file path is correct
- Check file permissions
- Try opening the file in a text editor first to verify it's readable

### Issue: "Foreign key constraint fails"
**Solution:**
- Make sure you're running all the CREATE TABLE statements in order
- The schema.sql has proper foreign key relationships
- Try running the script again from the beginning

---

## Verify Import Was Successful

After importing, verify everything worked:

```sql
-- Check if database exists
SHOW DATABASES;

-- Select the database
USE mahindra_sales;

-- List all tables
SHOW TABLES;

-- Check users table structure
DESCRIBE users;

-- Check if admin user was created
SELECT * FROM users WHERE username = 'admin';
```

You should see:
- Database: `mahindra_sales` exists
- 7 tables listed
- Admin user with username 'admin'

---

## Next Steps

After successfully importing:

1. ✅ Database created
2. ✅ Tables created
3. (Optional) Import `seed_data.sql` for sample data:
   - File → Open SQL Script → select `seed_data.sql`
   - Make sure `mahindra_sales` is selected
   - Click Execute ⚡
4. 🔄 Create backend API to connect to database
5. 🔄 Update React app to use API instead of localStorage

---

## Quick Reference

**Keyboard Shortcuts in MySQL Workbench:**
- `Ctrl+O` - Open SQL Script
- `Ctrl+Shift+Enter` - Execute all statements
- `Ctrl+Enter` - Execute selected statement
- `Ctrl+T` - New Query Tab
- `Ctrl+R` - Refresh schema list

