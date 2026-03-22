# Debugging Submission Issues

## Issues Fixed

1. ✅ Added better error logging in API service
2. ✅ Added console.log statements to track data flow
3. ✅ Improved error messages

## How to Debug

### Step 1: Open Browser Console
- Press F12 in your browser
- Go to Console tab

### Step 2: Try Submitting
- Submit a new enquiry or add existing owner
- Watch the console for:
  - "API Request:" - Shows what's being sent
  - "API Success Response:" - Shows successful response
  - "API Error:" - Shows any errors

### Step 3: Check Backend Logs
- Look at the terminal where the backend server is running
- Check for any error messages

## Common Issues

### 1. Authentication Error
- **Symptom**: "No token provided" or "Invalid token"
- **Fix**: Make sure you're logged in, refresh the page

### 2. Validation Error
- **Symptom**: "Enquiry type and priority are required"
- **Fix**: Make sure all required fields are filled

### 3. Database Error
- **Symptom**: "ER_DUP_ENTRY" or "Foreign key constraint"
- **Fix**: Check database constraints

### 4. Network Error
- **Symptom**: "Failed to fetch" or CORS error
- **Fix**: Make sure backend server is running on port 3001

## Next Steps

1. Try submitting again
2. Check browser console for errors
3. Check backend terminal for errors
4. Share the error messages you see

