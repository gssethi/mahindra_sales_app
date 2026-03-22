# Quick Deployment Steps for GoDaddy

## Summary
Since GoDaddy shared hosting doesn't support Node.js, you'll:
1. Host **backend** on Render.com (FREE)
2. Host **frontend** on GoDaddy (your existing hosting)

---

## Part 1: Deploy Backend to Render.com (15 minutes)

### Step 1: Prepare Code for GitHub
```bash
# In your project root
git init
git add .
git commit -m "Initial commit for deployment"
# Push to GitHub (create repo on GitHub first)
git remote add origin https://github.com/yourusername/mahindra-tractor-sales.git
git push -u origin main
```

### Step 2: Deploy to Render.com
1. Go to https://render.com → Sign up (FREE)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `mahindra-sales-api`
   - **Root Directory**: `server` ⚠️ IMPORTANT
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
   - **Plan**: Free (or Hobby $7/month for better performance)

### Step 3: Add Environment Variables in Render
Click **"Environment"** tab and add:
```
NODE_ENV=production
PORT=10000
DB_HOST=your-godaddy-mysql-host
DB_USER=your-godaddy-mysql-user
DB_PASSWORD=your-godaddy-mysql-password
DB_NAME=your-godaddy-mysql-database
JWT_SECRET=generate-a-random-secret-key-here-min-32-chars
ALLOWED_ORIGINS=https://yourdomain.com,http://yourdomain.com,https://www.yourdomain.com
```

**Find GoDaddy MySQL credentials:**
- Log in to GoDaddy cPanel
- Go to **MySQL Databases**
- Note: Hostname, Username, Database Name
- You may need to create a new database and user

### Step 4: Get Your Backend URL
After deployment, Render gives you:
- URL: `https://mahindra-sales-api.onrender.com`
- Test it: `https://mahindra-sales-api.onrender.com/api/health`
- Should return: `{"status":"OK","message":"API is running"}`

---

## Part 2: Deploy Frontend to GoDaddy (10 minutes)

### Step 1: Create Production Environment File
Create file `.env.production` in project root:
```env
VITE_API_URL=https://mahindra-sales-api.onrender.com/api
```
**Replace** `mahindra-sales-api.onrender.com` with your actual Render backend URL.

### Step 2: Build Frontend
```bash
npm run build
```
This creates a `dist` folder with all files ready for deployment.

### Step 3: Upload to GoDaddy
1. **Log in to GoDaddy cPanel**
2. **Open File Manager** (or use FTP client like FileZilla)
3. **Navigate to `public_html`** (or your domain's root folder)
4. **Delete old files** (if any)
5. **Upload ALL contents** from the `dist` folder
   - Select all files inside `dist/` (not the `dist` folder itself)
   - Upload: `index.html`, `assets/`, etc.
   - Make sure `index.html` is in the root of `public_html`

### Step 4: Create .htaccess for React Router
In `public_html`, create `.htaccess` file with:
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

### Step 5: Test
Visit `http://yourdomain.com` (or `https://yourdomain.com`)
- Should load your React app
- Check browser console for errors
- Try logging in

---

## Part 3: Set Up Database on GoDaddy

### Step 1: Create MySQL Database
1. Go to GoDaddy cPanel → **MySQL Databases**
2. Create new database: `mahindra_sales`
3. Create new MySQL user with password
4. Add user to database with **ALL PRIVILEGES**
5. Note down:
   - Database name
   - Username
   - Password
   - Host (usually `localhost` or shown in cPanel)

### Step 2: Import Database Schema
1. Go to cPanel → **phpMyAdmin**
2. Select your database
3. Click **Import** tab
4. Choose file: `database/schema.sql`
5. Click **Go**

### Step 3: Import Tractor Models (Optional)
In phpMyAdmin:
1. Select your database
2. Click **Import** tab
3. Choose file: `database/tractor_models.sql`
4. Click **Go**

### Step 4: Update Backend Environment Variables
In Render.com dashboard:
- Update `DB_HOST` with GoDaddy MySQL host
- Update `DB_USER` with your MySQL username
- Update `DB_PASSWORD` with your MySQL password
- Update `DB_NAME` with your database name
- Click **"Save Changes"** → Render will restart your backend

---

## Part 4: Test Everything

### ✅ Backend Tests
1. Health check: `https://your-backend.onrender.com/api/health` → Should work
2. Test login (use Postman or curl):
   ```
   POST https://your-backend.onrender.com/api/auth/login
   Body: {"username":"admin","password":"your-password"}
   ```

### ✅ Frontend Tests
1. Visit your domain
2. Try logging in
3. Check browser console (F12) for any API errors
4. Test creating a customer
5. Test creating an enquiry

### ✅ Database Tests
- Login should work
- Dashboard should show data
- Customer creation should work

---

## Troubleshooting

### ❌ Frontend can't connect to backend
**Solution**: 
- Check CORS in `server/index.js` - make sure your domain is in `ALLOWED_ORIGINS`
- Verify `VITE_API_URL` in `.env.production` matches your Render URL
- Rebuild frontend: `npm run build`

### ❌ Database connection error
**Solution**:
- Check GoDaddy MySQL host (might not be `localhost`)
- Verify MySQL user has ALL PRIVILEGES
- Check firewall - GoDaddy might block external connections
  - You may need to whitelist Render's IP (contact GoDaddy support)

### ❌ 404 errors on page refresh
**Solution**: 
- Make sure `.htaccess` file is uploaded to `public_html`
- Check that mod_rewrite is enabled (should be on shared hosting)

### ❌ Backend crashes on Render
**Solution**:
- Check Render logs: Dashboard → Your Service → Logs
- Common issues:
  - Missing environment variables
  - Port mismatch (use `PORT` env var, not hardcoded)
  - Database connection fails

---

## File Uploads Issue ⚠️

**Important**: Render's free tier has **ephemeral storage** - uploaded files will be **lost on restart**!

### Quick Fix: Disable Uploads for Now
Comment out photo upload functionality temporarily.

### Proper Fix: Use Cloud Storage
- **Cloudinary** (easiest, free tier): https://cloudinary.com
- **AWS S3** (reliable, ~$5/month): https://aws.amazon.com/s3
- I can help implement cloud storage if needed.

---

## Cost Summary

- ✅ GoDaddy Hosting: Already paid
- ✅ Render Backend: FREE tier (or $7/month for better performance)
- ✅ GoDaddy MySQL: Included
- ✅ Cloud Storage (optional): Free tier available

**Total: $0-12/month**

---

## Next Steps After Deployment

1. **Set up SSL** (HTTPS) on your domain if not already done
2. **Monitor Render logs** for any errors
3. **Test all features** thoroughly
4. **Set up backups** for database (GoDaddy might have this)
5. **Consider cloud storage** for photo uploads

---

## Need Help?

If you get stuck:
1. Check Render logs: Dashboard → Your Service → Logs
2. Check browser console (F12) for frontend errors
3. Verify all environment variables are set correctly
4. Make sure database credentials match GoDaddy MySQL

Let me know if you encounter any issues during deployment!

