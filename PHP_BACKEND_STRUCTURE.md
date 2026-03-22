# PHP 8 Backend Structure for GoDaddy Shared Hosting

## Overview
Converting Node.js/Express backend to PHP 8 so everything runs on GoDaddy shared hosting.

## Structure
```
api/
├── config/
│   ├── database.php          # Database connection (PDO)
│   └── config.php            # App configuration, environment variables
├── middleware/
│   ├── auth.php              # JWT authentication middleware
│   └── cors.php              # CORS headers
├── routes/
│   ├── auth.php              # /api/auth/*
│   ├── customers.php         # /api/customers/*
│   ├── enquiries.php         # /api/enquiries/*
│   ├── admin.php             # /api/admin/*
│   ├── dashboard.php         # /api/dashboard/*
│   ├── tractor_models.php    # /api/tractor-models/*
│   └── upload.php            # /api/upload/*
├── utils/
│   ├── jwt.php               # JWT encode/decode functions
│   ├── metrics.php           # Sales metrics calculation
│   └── helpers.php           # Helper functions
├── uploads/
│   └── tractors/             # Uploaded tractor photos
├── .htaccess                 # URL rewriting, routing
└── index.php                 # Entry point, route dispatcher
```

## Technology Stack
- **PHP 8.0+** (GoDaddy supports PHP 8.0+)
- **PDO** for MySQL (better than mysqli, same DB)
- **JWT** via `firebase/php-jwt` Composer package
- **bcrypt** for password hashing (built into PHP 8)
- **.htaccess** for clean URLs and routing

## Key Conversions

### Node.js → PHP
- `express.Router()` → `.htaccess` + `index.php` routing
- `async/await` → `try/catch` with PDO
- `bcrypt` → `password_hash()` / `password_verify()`
- `jsonwebtoken` → `firebase/php-jwt` package
- `multer` → `$_FILES` handling
- `cors` → PHP headers in `cors.php`

## Dependencies (Composer)
```json
{
  "require": {
    "php": ">=8.0",
    "firebase/php-jwt": "^6.0"
  }
}
```

## File Structure on GoDaddy
Upload to: `public_html/api/` (or `public_html/backend/`)

The React frontend will call: `https://yourdomain.com/api/auth/login`, etc.

