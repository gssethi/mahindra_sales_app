# Database Recommendation for GoDaddy Hosting

## Primary Recommendation: **MySQL/MariaDB**

### Why MySQL for GoDaddy?
✅ **Built-in Support**: GoDaddy shared hosting includes MySQL databases (usually 1-10 databases included)
✅ **Cost-Effective**: Free with most hosting plans
✅ **Reliable**: Industry-standard, proven technology
✅ **Good Performance**: Handles moderate traffic well
✅ **Easy Management**: phpMyAdmin included in cPanel
✅ **Compatible**: Works with PHP and Node.js backends

### Database Structure Recommended

Based on your app's requirements, you'll need these tables:

#### 1. **users** (Authentication & User Management)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- username (VARCHAR, UNIQUE)
- password (VARCHAR - hashed)
- name (VARCHAR)
- role (ENUM: 'admin', 'salesman')
- disabled (BOOLEAN, default: false)
- first_login (BOOLEAN, default: true)
- temporary_password (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 2. **customers** (Customer Information)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- first_name (VARCHAR)
- middle_name (VARCHAR, nullable)
- last_name (VARCHAR)
- mobile (VARCHAR, UNIQUE, INDEXED)
- address (TEXT)
- photo_url (VARCHAR, nullable)
- created_by (INT, FOREIGN KEY -> users.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 3. **customer_locations** (GPS Location Data)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- customer_id (INT, FOREIGN KEY -> customers.id)
- latitude (DECIMAL(10, 8))
- longitude (DECIMAL(11, 8))
- area (VARCHAR)
- city (VARCHAR)
- state (VARCHAR)
- full_address (TEXT)
- captured_at (TIMESTAMP)
```

#### 4. **tractors** (Tractor Ownership)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- customer_id (INT, FOREIGN KEY -> customers.id)
- brand (VARCHAR)
- model (VARCHAR)
- rate (VARCHAR, nullable)
- purchased_from (VARCHAR, nullable)
- purchase_price (DECIMAL(12, 2), nullable)
- created_at (TIMESTAMP)
```

#### 5. **enquiries** (Sales Enquiries)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- customer_id (INT, FOREIGN KEY -> customers.id)
- enquiry_type (ENUM: 'new_purchase', 'repair', 'service')
- mahindra_model (VARCHAR, nullable)
- quantity (INT, default: 1)
- priority (ENUM: 'hot', 'warm', 'cold')
- purchase_timeframe (VARCHAR)
- trolley (BOOLEAN, default: false)
- implements (BOOLEAN, default: false)
- status (VARCHAR, default: 'pending')
- created_by (INT, FOREIGN KEY -> users.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 6. **follow_ups** (Follow-up Management)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- enquiry_id (INT, FOREIGN KEY -> enquiries.id)
- customer_id (INT, FOREIGN KEY -> customers.id)
- assigned_to (INT, FOREIGN KEY -> users.id)
- follow_up_date (DATE)
- follow_up_time (TIME)
- status (ENUM: 'pending', 'completed', 'cancelled')
- notes (TEXT, nullable)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 7. **sales_metrics** (Monthly Sales Data)
```sql
- id (PRIMARY KEY, AUTO_INCREMENT)
- user_id (INT, FOREIGN KEY -> users.id)
- month (INT, 1-12)
- year (INT)
- new_customers (INT, default: 0)
- enquiries (INT, default: 0)
- tractors_sold (INT, default: 0)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- UNIQUE KEY (user_id, month, year)
```

---

## Alternative Options

### Option 2: **PostgreSQL** (If Available)
- **Best for**: More complex queries and advanced features
- **Requirement**: GoDaddy managed hosting or VPS
- **Pros**: Better for complex relationships, JSON support
- **Cons**: Less common on shared hosting

### Option 3: **Cloud Database Services** (Recommended for Scale)
If your traffic grows or you need better reliability:

#### A. **MongoDB Atlas** (Free Tier Available)
- **Best for**: Flexible schema, document storage
- **Pros**: Free tier (512MB), easy to scale, managed service
- **Cons**: Different query syntax (NoSQL)

#### B. **AWS RDS MySQL** (via GoDaddy Cloud)
- **Best for**: Enterprise-grade reliability
- **Pros**: Automated backups, high availability
- **Cons**: Additional cost (~$15-20/month)

#### C. **PlanetScale** (MySQL Compatible)
- **Best for**: Serverless, auto-scaling
- **Pros**: Free tier available, GitHub integration
- **Cons**: Newer service

---

## Implementation Steps for GoDaddy

### 1. **Set Up MySQL Database in GoDaddy**
1. Log into GoDaddy cPanel
2. Go to "MySQL Databases"
3. Create a new database (e.g., `mahindra_sales`)
4. Create a database user and grant full privileges
5. Note down: Database name, Username, Password, Host (usually `localhost`)

### 2. **Create Database Schema**
- Use phpMyAdmin in cPanel to run SQL scripts
- Or connect via MySQL command line
- Create all tables as per schema above

### 3. **Backend API Required**
Since this is a React app, you'll need a backend API:

**Option A: Node.js + Express (Recommended)**
- Host on GoDaddy using Node.js hosting (if available)
- Or use a separate Node.js hosting service (Heroku, Railway, Render)
- Connect to MySQL using `mysql2` or `sequelize` package

**Option B: PHP Backend**
- Works directly on GoDaddy shared hosting
- Use PDO or MySQLi to connect to database
- Create REST API endpoints

**Option C: Serverless Functions**
- Use Vercel/Netlify Functions for API
- Connect to cloud database (MongoDB Atlas, PlanetScale)

### 4. **File Storage for Photos**
- Store photos in GoDaddy's file system (`/public/uploads/`)
- Store file paths in database
- Or use cloud storage: AWS S3, Cloudinary, or ImgBB

---

## Cost Estimate (GoDaddy Shared Hosting)

| Item | Cost |
|------|------|
| Shared Hosting Plan | $5-12/month |
| MySQL Database | Included (usually 1-10 DBs) |
| Storage (photos) | Included (usually 100GB) |
| **Total** | **$5-12/month** |

For cloud database (if needed):
- MongoDB Atlas: Free (512MB) or $9/month (2GB)
- PlanetScale: Free (1 branch) or $29/month
- AWS RDS: $15-25/month

---

## Recommended Tech Stack for GoDaddy

### Frontend
- React + Vite (build and deploy static files to GoDaddy)

### Backend API
- **Node.js + Express** (if GoDaddy supports Node.js)
- **PHP** (most compatible with GoDaddy shared hosting)
- **Python + Flask** (if GoDaddy supports Python)

### Database
- **MySQL** (included with hosting)

### Storage
- Local file system (for photos)
- Or Cloudinary (free tier: 25GB, 25GB bandwidth/month)

---

## Next Steps

1. **Choose your backend**: PHP (easiest on GoDaddy) or Node.js
2. **Set up MySQL database** in GoDaddy cPanel
3. **Create database schema** using the SQL provided above
4. **Build backend API** to replace localStorage calls
5. **Update React app** to use API endpoints instead of localStorage
6. **Deploy**: Build React app (`npm run build`) and upload to GoDaddy

---

## Security Recommendations

1. **Hash passwords** using bcrypt (never store plain passwords)
2. **Use prepared statements** to prevent SQL injection
3. **Validate all inputs** on backend
4. **Use HTTPS** (SSL certificate - usually free with GoDaddy)
5. **Implement JWT tokens** for authentication
6. **Set up CORS** properly for API
7. **Regular database backups** (GoDaddy usually includes this)

---

## Quick Start Commands

```bash
# Connect to MySQL (via terminal or phpMyAdmin)
mysql -u your_username -p your_database_name

# Or use connection string in your backend:
# mysql://username:password@localhost:3306/database_name
```

---

**Recommendation**: Start with **MySQL on GoDaddy** (included in hosting). If you need to scale later, migrate to a cloud database service.

