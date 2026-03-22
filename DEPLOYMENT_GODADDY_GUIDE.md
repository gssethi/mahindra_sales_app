# Deployment Guide for GoDaddy Shared Hosting

## Problem
GoDaddy Web Hosting Deluxe (shared Linux) does **NOT support Node.js**. Your backend is built with Node.js/Express, so you need a different hosting solution.

## Solution: Split Hosting
- **Frontend (React)**: Host on GoDaddy (static files only)
- **Backend (Node.js)**: Host separately on a service that supports Node.js

---

## Option 1: Free Node.js Hosting Services (Recommended)

### A. **Render.com** (Recommended - Free Tier Available)

1. **Create Account**: Sign up at https://render.com (free tier available)

2. **Deploy Backend**:
   - Go to Dashboard → New → Web Service
   - Connect your GitHub repository (or push your code to GitHub first)
   - Settings:
     - **Name**: `mahindra-sales-api`
     - **Root Directory**: `server`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `node index.js`
     - **Plan**: Free (or paid for better performance)

3. **Environment Variables** (in Render Dashboard):
   ```
   NODE_ENV=production
   PORT=10000
   DB_HOST=your-godaddy-mysql-host
   DB_USER=your-godaddy-mysql-user
   DB_PASSWORD=your-godaddy-mysql-password
   DB_NAME=your-godaddy-mysql-database
   JWT_SECRET=your-very-secure-secret-key-here
   ```

4. **Get Backend URL**: 
   - Render will give you: `https://mahindra-sales-api.onrender.com`
   - Your API will be at: `https://mahindra-sales-api.onrender.com/api`

5. **CORS Configuration**: Update `server/index.js` to allow your GoDaddy domain:
   ```javascript
   app.use(cors({
     origin: ['https://yourdomain.com', 'http://yourdomain.com'],
     credentials: true
   }));
   ```

---

### B. **Railway.app** (Alternative - Has Free Trial)

1. Sign up at https://railway.app
2. New Project → Deploy from GitHub
3. Select your repository
4. Set Root Directory to `server`
5. Add environment variables
6. Get your backend URL (e.g., `https://your-app.railway.app`)

---

### C. **Fly.io** (Alternative)

1. Install Fly CLI: `npm install -g @fly/cli`
2. Run `fly launch` in your project
3. Configure and deploy

---

## Option 2: VPS Hosting (If You Want Full Control)

If you prefer to host everything yourself:
- **DigitalOcean Droplet** ($4-6/month)
- **Linode** ($5/month)
- **Vultr** ($2.50/month)

But you'll need to:
- Set up Node.js
- Configure Nginx
- Set up PM2 (process manager)
- Manage SSL certificates

---

## Step-by-Step: Deploy Frontend to GoDaddy

### 1. Build Your React App

```bash
# In your project root directory
npm run build
```

This creates a `dist` folder with all static files.

### 2. Create `.env.production` File

Create a file `.env.production` in your project root:

```env
VITE_API_URL=https://your-backend-url.onrender.com/api
```

**Important**: Replace `your-backend-url.onrender.com` with your actual backend URL from Render/Railway/etc.

### 3. Rebuild with Production Environment

```bash
npm run build
```

Now your `dist` folder will have the correct API URL baked in.

### 4. Upload to GoDaddy

1. **Via FTP/File Manager**:
   - Log in to GoDaddy File Manager or use FTP (FileZilla, WinSCP, etc.)
   - Navigate to `public_html` folder (or your domain's root folder)
   - Upload **ALL contents** of the `dist` folder
   - Make sure `index.html` is in the root

2. **Create `.htaccess` File** (for React Router):
   - Create a file named `.htaccess` in your `public_html` folder
   - Add this content:
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

### 5. Verify Upload

- Your site should be accessible at: `http://yourdomain.com`
- Check browser console for any API connection errors

---

## Step-by-Step: Configure Backend for Production

### 1. Update CORS in `server/index.js`

```javascript
import cors from 'cors';

// Update CORS to allow your GoDaddy domain
app.use(cors({
  origin: [
    'https://yourdomain.com',
    'http://yourdomain.com',
    'https://www.yourdomain.com',
    'http://www.yourdomain.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 2. Update Database Connection

Make sure your `server/.env` has the correct GoDaddy MySQL credentials:

```env
DB_HOST=your-godaddy-mysql-hostname
DB_USER=your-godaddy-mysql-username
DB_PASSWORD=your-godaddy-mysql-password
DB_NAME=your-godaddy-mysql-database-name
```

**Note**: GoDaddy usually provides MySQL via cPanel. You can create a database there.

### 3. Deploy Backend Code

1. **Create a GitHub Repository** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/mahindra-tractor-sales.git
   git push -u origin main
   ```

2. **Connect to Render/Railway**:
   - Link your GitHub repo
   - Set root directory to `server`
   - Add environment variables
   - Deploy

### 4. Test Backend

After deployment, test your backend:
- Health check: `https://your-backend-url.onrender.com/api/health`
- Should return: `{"status":"OK","message":"API is running"}`

---

## Database Setup on GoDaddy

### 1. Create MySQL Database in GoDaddy cPanel

1. Log in to GoDaddy cPanel
2. Go to **MySQL Databases**
3. Create a new database (e.g., `yourdomain_mahindra_sales`)
4. Create a new MySQL user
5. Add user to database with **ALL PRIVILEGES**
6. Note down:
   - Database name
   - Database host (usually `localhost` or `mysql.yourdomain.com`)
   - Username
   - Password

### 2. Import Database Schema

1. **Option A: Via phpMyAdmin** (if available):
   - Go to cPanel → phpMyAdmin
   - Select your database
   - Import `database/schema.sql`

2. **Option B: Via MySQL Command Line**:
   ```bash
   mysql -h your-host -u your-user -p your-database < database/schema.sql
   ```

3. **Option C: Via MySQL Workbench** (from your local machine):
   - Connect to GoDaddy MySQL using credentials
   - Import `database/schema.sql`

### 3. Seed Tractor Models (Optional)

After importing schema, run:
```sql
-- In phpMyAdmin or MySQL client
SOURCE database/tractor_models.sql;
```

---

## File Uploads Consideration

Your backend stores uploaded photos in `server/uploads/tractors/`. 

**Important**: Free hosting services (Render, Railway) have **ephemeral file systems** - uploaded files will be **lost on restart**!

### Solution: Use Cloud Storage (Recommended)

1. **Option A: AWS S3** (Most reliable)
2. **Option B: Cloudinary** (Easier to set up, free tier available)
3. **Option C: Upload to GoDaddy via FTP** (Not recommended - slower)

I can help you implement cloud storage if needed.

---

## Testing Checklist

After deployment:

- [ ] Backend API is accessible (test `/api/health`)
- [ ] Frontend loads without errors
- [ ] Login works
- [ ] Dashboard loads data
- [ ] Can create customers
- [ ] Can create enquiries
- [ ] File uploads work (if using cloud storage)

---

## Troubleshooting

### Frontend Can't Connect to Backend

1. **Check CORS**: Make sure your domain is in the backend CORS whitelist
2. **Check API URL**: Verify `VITE_API_URL` in `.env.production` matches your backend URL
3. **Check HTTPS**: If your site uses HTTPS, backend must also use HTTPS

### Database Connection Errors

1. **Check GoDaddy MySQL Host**: It might not be `localhost` - check in cPanel
2. **Check Firewall**: GoDaddy might block external connections - you may need to whitelist your backend server's IP
3. **Check User Privileges**: Ensure MySQL user has all necessary permissions

### File Upload Issues

1. **Check Multer Configuration**: Ensure `server/config/upload.js` creates directories
2. **Check Permissions**: Backend service needs write permissions
3. **Use Cloud Storage**: For persistent file storage

---

## Quick Start Commands

### Local Testing (Before Deployment)

```bash
# Backend
cd server
npm install
# Create .env file with GoDaddy MySQL credentials
npm start

# Frontend (in another terminal)
npm install
# Create .env file with: VITE_API_URL=http://localhost:3001/api
npm run build
npm run preview
```

### Production Deployment

```bash
# 1. Build frontend with production API URL
echo "VITE_API_URL=https://your-backend.onrender.com/api" > .env.production
npm run build

# 2. Upload dist/ folder contents to GoDaddy public_html

# 3. Deploy backend to Render/Railway (via GitHub)
```

---

## Cost Estimate

- **GoDaddy Web Hosting**: Already paid ✅
- **Render/Railway Backend**: Free tier (or $7-10/month for better performance)
- **Database**: Included with GoDaddy ✅
- **Cloud Storage** (optional): Free tier (Cloudinary) or $5/month (S3)
- **Total**: **$0-15/month**

---

## Need Help?

If you encounter issues, let me know:
1. What error messages you see
2. Backend URL (if deployed)
3. Frontend domain
4. Any console errors from browser

