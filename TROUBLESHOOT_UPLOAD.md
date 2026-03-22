# Troubleshooting Upload Endpoint 404 Error

## Issue
Getting "Upload endpoint not found" (404) error when trying to upload photos.

## Debugging Steps

### 1. Verify Server is Running
```bash
# Check if server is listening on port 3001
netstat -ano | findstr :3001
```

### 2. Test the Upload Route Directly
Open browser and go to:
```
http://localhost:3001/api/upload/test
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Upload route is working!"
}
```

If this doesn't work, the route isn't registered properly.

### 3. Check Server Console
Look for these messages when server starts:
- `🚀 Server running on http://localhost:3001`
- `📊 API endpoints available at http://localhost:3001/api`

### 4. Test with curl/Postman

**Test upload endpoint:**
```bash
curl -X POST http://localhost:3001/api/upload/tractor-photos \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "photos=@path/to/image.jpg"
```

### 5. Verify Route Registration Order
In `server/index.js`, make sure routes are registered AFTER middleware:
```javascript
// Middleware first
app.use(cors());
app.use(express.json());
// ...

// Then routes
app.use('/api/upload', uploadRoutes);
```

### 6. Restart Server
After making changes, **restart the server**:
```bash
# Stop current server (Ctrl+C)
# Then start again
cd server
npm start
```

### 7. Check for Import Errors
Look for any errors in server console when it starts. The route file might not be loading.

## Common Causes

1. **Server not restarted** - Route changes require server restart
2. **Import error** - Check if `uploadRoutes` is imported correctly
3. **Route order** - Static routes might be intercepting
4. **Server crashed** - Check for uncaught errors

## Quick Fix

1. **Stop the server** (Ctrl+C in terminal)
2. **Restart the server:**
   ```bash
   cd server
   npm start
   ```
3. **Test the endpoint:**
   - Browser: `http://localhost:3001/api/upload/test`
   - Should return JSON success message
4. **Try uploading again**

