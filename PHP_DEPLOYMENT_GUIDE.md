# PHP 8 Backend Deployment Guide for GoDaddy

## ✅ Perfect Solution!

Converting your Node.js backend to **PHP 8** means everything runs on GoDaddy shared hosting - no separate backend hosting needed!

---

## 📁 File Structure Created

I've created the core PHP backend structure:

```
api/
├── config/
│   ├── config.php          ✅ Database & app config
│   └── database.php        ✅ PDO connection (singleton)
├── middleware/
│   ├── auth.php            ✅ JWT authentication
│   └── cors.php            ✅ CORS headers
├── utils/
│   └── jwt.php             ✅ JWT encode/decode (uses firebase/php-jwt)
├── routes/
│   └── auth.php            ✅ Login, change password, verify token
├── uploads/
│   └── tractors/           📁 Directory for uploaded photos
├── index.php               ✅ Main router/dispatcher
├── .htaccess               ✅ URL rewriting & routing
├── composer.json           ✅ Dependencies (firebase/php-jwt)
└── .env                    📝 Environment variables (create this)
```

---

## 🚀 Deployment Steps

### Step 1: Install Composer (for PHP dependencies)

**On your local machine** (before uploading to GoDaddy):

1. Download Composer: https://getcomposer.org/download/
2. Install it globally
3. In the `api/` folder, run:
   ```bash
   cd api
   composer install
   ```
   This creates a `vendor/` folder with the JWT library.

### Step 2: Create .env File

Create `api/.env` file:
```env
DB_HOST=localhost
DB_USER=your_godaddy_mysql_user
DB_PASSWORD=your_godaddy_mysql_password
DB_NAME=your_godaddy_database_name
JWT_SECRET=your-very-secure-secret-key-min-32-chars-change-this
ALLOWED_ORIGINS=https://yourdomain.com,http://yourdomain.com
```

**Note**: On GoDaddy, you might set these in **cPanel → Environment Variables** instead.

### Step 3: Complete Remaining Route Files

I've created the authentication routes. You need to convert these remaining routes:

1. **`api/routes/customers.php`** - Customer CRUD
2. **`api/routes/enquiries.php`** - Enquiry CRUD  
3. **`api/routes/admin.php`** - Admin operations
4. **`api/routes/dashboard.php`** - Dashboard metrics
5. **`api/routes/tractor_models.php`** - Tractor models list
6. **`api/routes/upload.php`** - File upload handling

### Step 4: Upload to GoDaddy

1. **Compress the `api/` folder** (including `vendor/` from Composer)
2. **Upload to GoDaddy** via FTP/File Manager
3. **Extract to**: `public_html/api/` (or `public_html/backend/`)

Your API will be accessible at:
- `https://yourdomain.com/api/auth/login`
- `https://yourdomain.com/api/customers`
- etc.

### Step 5: Set Permissions

Set folder permissions via File Manager or FTP:
```bash
api/uploads/tractors/ → 755 (writable for uploads)
api/ → 755
api/.htaccess → 644
```

### Step 6: Update Frontend API URL

In your React app, update `.env.production`:
```env
VITE_API_URL=https://yourdomain.com/api
```

Then rebuild:
```bash
npm run build
```

Upload the `dist/` folder to GoDaddy `public_html/`.

---

## 🔧 Key Differences: Node.js → PHP

### Authentication
**Node.js:**
```javascript
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, SECRET);
```

**PHP:**
```php
$headers = getallheaders();
$token = preg_match('/Bearer\s+(.*)$/i', $headers['Authorization'], $matches) ? $matches[1] : null;
$decoded = verifyToken($token);
```

### Database Queries
**Node.js:**
```javascript
const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
```

**PHP:**
```php
$stmt = $db->query('SELECT * FROM users WHERE id = ?', [$id]);
$rows = $stmt->fetchAll();
```

### File Uploads
**Node.js:**
```javascript
const multer = require('multer');
router.post('/upload', upload.array('photos', 10), ...);
```

**PHP:**
```php
if (isset($_FILES['photos'])) {
    $files = $_FILES['photos'];
    // Handle multiple files
}
```

### JSON Response
**Node.js:**
```javascript
res.json({ success: true, data: result });
```

**PHP:**
```php
header('Content-Type: application/json');
echo json_encode(['success' => true, 'data' => $result]);
```

---

## 📝 Route Template

Here's a template for creating PHP routes:

```php
<?php
/**
 * Example Route: customers.php
 * /api/customers/*
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../middleware/cors.php';

header('Content-Type: application/json');

// Authenticate user
$user = authenticate();

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

// Route: GET /api/customers
if ($method === 'GET' && count($pathParts) === 2) {
    try {
        $userId = $user['id'];
        $userRole = $user['role'];
        
        if ($userRole === 'admin') {
            $stmt = $db->query('SELECT * FROM customers ORDER BY created_at DESC');
        } else {
            $stmt = $db->query('SELECT * FROM customers WHERE created_by = ? ORDER BY created_at DESC', [$userId]);
        }
        $customers = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $customers
        ]);
    } catch (Exception $e) {
        error_log("Get customers error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch customers'
        ]);
    }
    exit;
}

// Route: GET /api/customers/:id
if ($method === 'GET' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    $id = (int)$pathParts[2];
    // Implementation here...
    exit;
}

// Route: POST /api/customers
if ($method === 'POST' && count($pathParts) === 2) {
    $data = json_decode(file_get_contents('php://input'), true);
    // Implementation here...
    exit;
}

// 404
http_response_code(404);
echo json_encode(['success' => false, 'message' => 'Route not found']);
```

---

## ✅ Advantages of PHP 8 on GoDaddy

1. ✅ **Everything on one hosting** - No separate backend needed
2. ✅ **PHP 8 is fast** - Comparable performance to Node.js for this use case
3. ✅ **No CORS issues** - Same domain = no CORS
4. ✅ **File uploads work** - Persistent storage on GoDaddy
5. ✅ **MySQL included** - Same database, just different connection
6. ✅ **Easy deployment** - FTP upload and done
7. ✅ **No server management** - GoDaddy handles PHP/MySQL

---

## 🐛 Troubleshooting

### "Class not found" error
**Solution**: Make sure `composer install` was run and `vendor/` folder is uploaded.

### "PDO connection failed"
**Solution**: 
- Check `.env` file has correct GoDaddy MySQL credentials
- Verify database exists in cPanel
- Check MySQL host (might not be `localhost`)

### "404 Route not found"
**Solution**: 
- Verify `.htaccess` file is in `api/` folder
- Check mod_rewrite is enabled (should be on shared hosting)
- Check file permissions

### "Upload failed"
**Solution**:
- Check `api/uploads/tractors/` folder exists
- Set folder permissions to 755
- Check `php.ini` upload_max_filesize and post_max_size

---

## 📦 What Needs to Be Completed

1. ✅ Core infrastructure (config, database, JWT, auth)
2. ✅ Authentication routes (`auth.php`)
3. ⏳ Customer routes (`customers.php`) - **Need to create**
4. ⏳ Enquiry routes (`enquiries.php`) - **Need to create**
5. ⏳ Admin routes (`admin.php`) - **Need to create**
6. ⏳ Dashboard routes (`dashboard.php`) - **Need to create**
7. ⏳ Tractor models routes (`tractor_models.php`) - **Need to create**
8. ⏳ Upload routes (`upload.php`) - **Need to create**
9. ⏳ Metrics utility (`utils/metrics.php`) - **Need to create**

---

## 🎯 Next Steps

1. **Complete remaining route files** - Convert from Node.js routes
2. **Test locally** - Set up PHP 8 locally and test all endpoints
3. **Deploy to GoDaddy** - Upload via FTP
4. **Test on production** - Verify all API endpoints work
5. **Update frontend** - Point to `https://yourdomain.com/api`

---

## 💡 Alternative: I Can Complete All Routes

If you want, I can convert **all remaining routes** to PHP 8 for you! This would include:
- All customer CRUD operations
- All enquiry operations
- Admin functions
- Dashboard metrics
- File uploads
- Everything else

Just let me know and I'll complete the full PHP backend!

