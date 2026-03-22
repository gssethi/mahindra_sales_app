# Test Image Access

## Quick Test Steps

### 1. Check File Names
Look in `server/uploads/tractors/` and note a filename, e.g.:
- `tractor-1234567890-987654321.jpg`

### 2. Test Direct URL
Open in browser:
```
http://localhost:3001/uploads/tractors/tractor-1234567890-987654321.jpg
```
(Replace with actual filename)

**If this works:** Static serving is OK, issue is with frontend
**If this fails:** Static serving has a problem

### 3. Check Database Photo URLs
```sql
USE mahindra_sales;
SELECT id, tractor_id, photo_url 
FROM tractor_photos 
LIMIT 5;
```

Check if `photo_url` matches the actual filename in the folder.

### 4. Check Browser Console
When viewing Customers page, open F12 → Console tab and look for:
- `Rendering photo X for Brand Model: http://localhost:3001/uploads/tractors/...`
- Any 404 errors for image URLs
- CORS errors

### 5. Test in Browser Console
Open browser console (F12) on Customers page and run:
```javascript
// Get first photo URL from a customer
const firstTractor = document.querySelector('.tractor-item');
if (firstTractor) {
  const img = firstTractor.querySelector('img');
  if (img) {
    console.log('Image URL:', img.src);
    console.log('Image natural width:', img.naturalWidth);
    console.log('Image natural height:', img.naturalHeight);
    
    // Try to load it manually
    fetch(img.src)
      .then(r => console.log('Image fetch status:', r.status))
      .catch(e => console.error('Image fetch error:', e));
  }
}
```

