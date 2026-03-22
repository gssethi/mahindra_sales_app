# Photo Storage System

## How Photos Are Stored

The system uses a **hybrid approach** which is the industry standard:

### 1. **Files Stored on Server Disk** ✅
- Location: `server/uploads/tractors/`
- Photos are saved as physical files on your server's hard drive
- Example: `server/uploads/tractors/tractor-1234567890-987654321.jpg`

### 2. **Database Stores File Paths** ✅
- Table: `tractor_photos`
- Column: `photo_url` stores the relative path
- Example value: `/uploads/tractors/tractor-1234567890-987654321.jpg`

## Why This Approach?

✅ **Efficient**: Database stores small text (URLs), not large binary data
✅ **Fast**: Files served directly by web server
✅ **Standard**: This is how most applications store files
✅ **Scalable**: Easy to move files to cloud storage (S3, Cloudinary) later

## File Flow

1. **User uploads photo** → Frontend sends file to `/api/upload/tractor-photos`
2. **Multer saves file** → File saved to `server/uploads/tractors/filename.jpg`
3. **Server returns URL** → Returns `/uploads/tractors/filename.jpg`
4. **Frontend sends URL** → URL included in tractor data
5. **Database stores URL** → URL saved in `tractor_photos` table
6. **Files served statically** → Express serves files from `/uploads` route

## Verify Photos Are Being Saved

### Check Server Console:
When you upload a photo, you should see:
```
📁 Saving file to: C:\Users\...\server\uploads\tractors
💾 File will be saved as: tractor-1234567890-987654321.jpg
Photo upload request received. Files: 1
Successfully uploaded 1 photos. URLs: [/uploads/tractors/tractor-1234567890-987654321.jpg]
```

### Check File System:
Navigate to: `C:\Users\Gurneet\mahindra-tractor-sales\server\uploads\tractors\`
- You should see `.jpg`, `.png`, etc. files there

### Check Database:
```sql
USE mahindra_sales;
SELECT * FROM tractor_photos;
```
- Should show rows with `photo_url` values like `/uploads/tractors/...`

## Accessing Photos

Photos are accessible via:
- URL: `http://localhost:3001/uploads/tractors/filename.jpg`
- This works because Express serves static files from `/uploads` route

## Troubleshooting

If photos aren't appearing:

1. **Check uploads directory exists:**
   ```
   C:\Users\Gurneet\mahindra-tractor-sales\server\uploads\tractors\
   ```

2. **Check server console for errors:**
   - Look for multer errors
   - Check file save confirmations

3. **Check file permissions:**
   - Server needs write permission to `server/uploads/` directory

4. **Verify static file serving:**
   - Test: `http://localhost:3001/uploads/tractors/test.jpg`
   - Should serve file or show 404 (not 403)

## Important Notes

- ❌ **Don't store image data in database** (blob fields) - very inefficient
- ✅ **Do store file paths in database** - this is correct
- ✅ **Files are saved automatically** when upload endpoint is called
- ✅ **Database only stores references** to files on disk

