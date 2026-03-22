# PHP 8 Backend API - Complete Conversion

## ✅ All Routes Converted!

This is a complete PHP 8 conversion of the Node.js/Express backend. All routes have been converted and are ready for GoDaddy shared hosting deployment.

## 📁 File Structure

```
api/
├── config/
│   ├── config.php          ✅ Configuration & environment
│   └── database.php        ✅ PDO database connection
├── middleware/
│   ├── auth.php            ✅ JWT authentication
│   └── cors.php            ✅ CORS headers
├── utils/
│   ├── jwt.php             ✅ JWT encode/decode
│   └── metrics.php         ✅ Sales metrics helper
├── routes/
│   ├── auth.php            ✅ Login, password change, verify
│   ├── customers.php       ✅ Customer CRUD
│   ├── enquiries.php       ✅ Enquiry CRUD
│   ├── admin.php           ✅ Admin operations
│   ├── dashboard.php       ✅ Dashboard metrics
│   ├── tractor_models.php  ✅ Tractor models reference
│   └── upload.php          ✅ File uploads
├── uploads/
│   └── tractors/           📁 Uploaded photos
├── vendor/                 📁 Composer dependencies (run composer install)
├── index.php               ✅ Main router
├── .htaccess               ✅ URL rewriting
├── composer.json           ✅ Dependencies
└── .env                    📝 Environment variables (create from .env.example)
```

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
cd api
composer install
```

### 2. Configure Environment
Create `.env` file from `.env.example` and update:
```env
DB_HOST=localhost
DB_USER=your_godaddy_mysql_user
DB_PASSWORD=your_godaddy_mysql_password
DB_NAME=your_godaddy_database_name
JWT_SECRET=your-very-secure-secret-key-min-32-chars
ALLOWED_ORIGINS=https://yourdomain.com,http://yourdomain.com
```

### 3. Set Permissions
```bash
chmod 755 api/uploads/tractors
```

### 4. Upload to GoDaddy
Upload entire `api/` folder to `public_html/api/`

### 5. Test
Visit: `https://yourdomain.com/api/health`
Should return: `{"status":"OK","message":"API is running"}`

## 📋 API Endpoints

All endpoints follow the same structure as the Node.js backend:

- `POST /api/auth/login` - User login
- `POST /api/auth/change-password` - Change password
- `GET /api/auth/verify` - Verify token

- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `GET /api/customers/check-mobile/:mobile` - Check mobile exists
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer

- `GET /api/enquiries` - Get all enquiries
- `GET /api/enquiries/my-enquiries` - Get user's enquiries
- `GET /api/enquiries/:id` - Get enquiry by ID
- `POST /api/enquiries` - Create enquiry
- `PUT /api/enquiries/:id` - Update enquiry
- `DELETE /api/enquiries/:id` - Delete enquiry

- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create user
- `POST /api/admin/users/:id/reset-password` - Reset password
- `PUT /api/admin/users/:id/toggle-disable` - Enable/disable user
- `GET /api/admin/stats` - Get statistics

- `GET /api/dashboard` - Get dashboard data

- `GET /api/tractor-models/brands` - Get all brands
- `GET /api/tractor-models/brand/:brand` - Get models by brand
- `GET /api/tractor-models/models` - Get all models

- `POST /api/upload/tractor-photos` - Upload tractor photos
- `GET /api/upload/test` - Test upload route

## 🔧 Features

✅ **JWT Authentication** - Secure token-based auth
✅ **Role-based Access** - Admin vs Salesman permissions
✅ **Transaction Support** - Database transactions for data integrity
✅ **File Uploads** - Multiple photo upload support
✅ **CORS Support** - Configurable allowed origins
✅ **Error Handling** - Comprehensive error logging
✅ **Metrics Calculation** - Real-time sales metrics

## 📝 Notes

- **Database Schema**: Uses the same MySQL schema as Node.js backend
- **API Compatibility**: 100% compatible with existing React frontend
- **File Uploads**: Stored in `api/uploads/tractors/`, served via `/api/uploads/tractors/`
- **Error Logging**: Errors logged to PHP error log (check GoDaddy cPanel)

## 🐛 Troubleshooting

### "Class not found" errors
**Solution**: Run `composer install` and ensure `vendor/` folder is uploaded.

### "PDO connection failed"
**Solution**: Check `.env` file has correct GoDaddy MySQL credentials.

### "404 Route not found"
**Solution**: 
- Check `.htaccess` is uploaded
- Verify mod_rewrite is enabled
- Check file permissions (755 for directories, 644 for files)

### Upload fails
**Solution**:
- Check `api/uploads/tractors/` folder exists and is writable (755)
- Verify PHP `upload_max_filesize` and `post_max_size` settings
- Check disk space on GoDaddy

## ✅ Conversion Complete!

All Node.js routes have been successfully converted to PHP 8. The API is ready for deployment to GoDaddy shared hosting!

