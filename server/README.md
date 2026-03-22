# Backend API Server

Express.js API server for Mahindra Tractor Sales application.

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `server` directory:

```env
# Server Configuration
PORT=3001

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=mahindra_sales

# JWT Secret (generate a random string)
JWT_SECRET=your-secret-key-change-this-in-production
```

**Important**: 
- Replace `your_mysql_password_here` with your actual MySQL root password
- Generate a strong random string for `JWT_SECRET` in production

### 3. Start the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/change-password` - Change password
- `GET /api/auth/verify` - Verify token

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `GET /api/customers/check-mobile/:mobile` - Check if mobile exists
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer

### Enquiries
- `GET /api/enquiries` - Get all enquiries
- `GET /api/enquiries/my-enquiries` - Get current user's enquiries
- `GET /api/enquiries/:id` - Get enquiry by ID
- `POST /api/enquiries` - Create new enquiry
- `PUT /api/enquiries/:id` - Update enquiry
- `DELETE /api/enquiries/:id` - Delete enquiry

### Admin
- `GET /api/admin/users` - Get all users (Admin only)
- `POST /api/admin/users` - Create new user (Admin only)
- `POST /api/admin/users/:id/reset-password` - Reset user password (Admin only)
- `PUT /api/admin/users/:id/toggle-disable` - Enable/disable user (Admin only)
- `GET /api/admin/stats` - Get statistics (Admin only)

### Dashboard
- `GET /api/dashboard` - Get dashboard data for current user

### Health Check
- `GET /api/health` - Check if API is running

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Default Admin Account

After setting up the database, you can login with:
- **Username**: `admin`
- **Password**: `admin123` (if using default from schema.sql)

**Note**: Make sure to hash the admin password properly in production!

## Database Connection

The server connects to MySQL using the configuration from `.env` file. Make sure:
1. MySQL service is running
2. Database `mahindra_sales` exists
3. All tables are created (run `schema.sql`)
4. Database credentials in `.env` are correct

## Troubleshooting

### Port already in use
Change `PORT` in `.env` file to a different port (e.g., 3002)

### Database connection error
- Check MySQL service is running
- Verify database credentials in `.env`
- Ensure database `mahindra_sales` exists
- Check MySQL user has proper permissions

### Module not found errors
Run `npm install` again in the `server` directory

## Production Deployment

For production:
1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Use environment-specific database credentials
4. Enable HTTPS
5. Set up proper CORS configuration
6. Use a process manager like PM2

## Testing the API

You can test the API using:
- **Postman**
- **cURL**
- **Browser** (for GET requests)

Example login request:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

