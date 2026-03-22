# Debugging Photo Display Issues

## Steps to Debug

### 1. Check Browser Console (F12)
Open the Customers List page and check the console. You should see:
- `Customers loaded: [...]`
- `Customer X details: {...}`
- `Customer X tractors: [...]`
- `Tractor X (Brand Model): Y photos`
- `Rendering photo X for Brand Model: http://...`

### 2. Check Server Console
When loading customer details, you should see:
- `Tractor X (Brand Model): Found Y photos`
- `Photo URLs: [...]`
- `Customer X: Returning Y tractors with photos`

### 3. Verify Database Has Photos
Run this SQL:
```sql
USE mahindra_sales;

-- Check if photos exist
SELECT 
    t.id as tractor_id,
    t.brand,
    t.model,
    COUNT(tp.id) as photo_count,
    GROUP_CONCAT(tp.photo_url) as photo_urls
FROM tractors t
LEFT JOIN tractor_photos tp ON t.id = tp.tractor_id
GROUP BY t.id
HAVING photo_count > 0;
```

### 4. Test Image URL Directly
1. Get a photo URL from the database
2. Open in browser: `http://localhost:3001/uploads/tractors/filename.jpg`
3. If it shows 404, the file doesn't exist on disk
4. If it shows the image, the static serving works

### 5. Check File System
Navigate to: `C:\Users\Gurneet\mahindra-tractor-sales\server\uploads\tractors\`
- Are there any `.jpg`, `.png` files?
- If folder doesn't exist, photos weren't uploaded

### 6. Common Issues

**Issue: Photos array is empty**
- Check if photos were actually uploaded when creating customer
- Check database for `tractor_photos` entries
- Check server console for upload errors

**Issue: Photos exist but URLs are wrong**
- Check `photo_url` format in database (should be `/uploads/tractors/...`)
- Check `API_BASE_URL` in frontend (should be `http://localhost:3001`)

**Issue: 404 errors when loading images**
- Check if files exist in `server/uploads/tractors/`
- Check if static file serving is configured: `app.use('/uploads', express.static(...))`
- Check server is running on port 3001

**Issue: CORS errors**
- Check server has CORS enabled
- Check if image requests are being blocked

### 7. Quick Test
1. Open browser console (F12)
2. Go to Customers List page
3. Look for console logs showing:
   - How many customers loaded
   - How many tractors per customer
   - How many photos per tractor
   - The actual image URLs being used

### 8. Manual Image Test
In browser console, try:
```javascript
const img = new Image();
img.src = 'http://localhost:3001/uploads/tractors/tractor-1234567890-987654321.jpg';
img.onload = () => console.log('Image loaded!');
img.onerror = () => console.error('Image failed to load');
```

## What to Share for Debugging

1. Browser console output (all logs)
2. Server console output (when loading customers)
3. Database query results (from step 3)
4. Whether direct image URL works (step 4)
5. Whether files exist in uploads folder (step 5)

