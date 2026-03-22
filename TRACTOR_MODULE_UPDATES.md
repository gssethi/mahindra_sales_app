# Tractor Module Updates

## Summary of Changes

The "Tractors Owned" module has been updated with the following changes:

### 1. Removed Fields
- **Rate (Optional)** - Removed from the form and database

### 2. New Required Field
- **Purpose for Use** - Mandatory dropdown with options:
  - Trolley
  - Loader
  - Farming

### 3. New Optional Features
- **Tractor Photos** - Multiple images can be uploaded per tractor
  - Mobile camera capture supported (uses `capture="environment"` attribute)
  - Multiple file selection allowed
  - Photo preview with remove option
  - Photos stored in `server/uploads/tractors/`
  
- **Notes** - Optional text area for additional information about the tractor

## Database Changes

### Schema Updates
1. **tractors table** - Modified:
   - Removed: `rate` column
   - Added: `purpose_for_use` VARCHAR(50) NOT NULL
   - Added: `notes` TEXT NULL

2. **New table: tractor_photos** - Created:
   - `id` INT AUTO_INCREMENT PRIMARY KEY
   - `tractor_id` INT NOT NULL (Foreign Key)
   - `photo_url` VARCHAR(500) NOT NULL
   - `photo_order` INT NOT NULL DEFAULT 0
   - `created_at` TIMESTAMP

### Migration Script
Run `database/update_tractors_table.sql` to update existing database:

```sql
-- This script:
-- 1. Adds purpose_for_use and notes columns
-- 2. Removes rate column
-- 3. Creates tractor_photos table
```

**Or run the SQL commands manually:**
```sql
USE mahindra_sales;

-- Add new columns
ALTER TABLE tractors
ADD COLUMN purpose_for_use VARCHAR(50) NULL,
ADD COLUMN notes TEXT NULL;

-- Remove rate column
ALTER TABLE tractors DROP COLUMN IF EXISTS rate;

-- Set default for existing records
UPDATE tractors SET purpose_for_use = 'Farming' WHERE purpose_for_use IS NULL;

-- Make purpose_for_use NOT NULL
ALTER TABLE tractors MODIFY COLUMN purpose_for_use VARCHAR(50) NOT NULL;

-- Create tractor_photos table (see schema.sql for full definition)
```

## Backend Changes

### New Files
- `server/config/upload.js` - Multer configuration for file uploads
- `server/routes/upload.js` - Photo upload endpoint

### Updated Files
- `server/routes/customers.js` - Updated to handle:
  - `purpose_for_use` field
  - `notes` field
  - Photo URLs array
  - Insert into `tractor_photos` table

- `server/index.js` - Added:
  - Static file serving for `/uploads` directory
  - Upload routes

### Dependencies
- Installed `multer` package for file uploads

### API Endpoints

#### POST /api/upload/tractor-photos
Upload multiple tractor photos.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with `photos` field (array of files)

**Response:**
```json
{
  "success": true,
  "message": "Photos uploaded successfully",
  "data": {
    "urls": ["/uploads/tractors/tractor-1234567890.jpg", ...]
  }
}
```

## Frontend Changes

### Updated Files
- `src/pages/AddExistingOwner.jsx`:
  - Removed `rate` field from state and form
  - Added `purposeForUse` (required dropdown)
  - Added `photos` array to tractor state
  - Added `notes` textarea
  - Added photo upload with camera capture
  - Added photo preview grid
  - Updated form submission to upload photos first
  - Updated validation to require `purposeForUse`

- `src/services/api.js`:
  - Added `uploadAPI.uploadTractorPhotos()` method

- `src/pages/AddExistingOwner.css`:
  - Added styles for photo preview grid
  - Added styles for photo preview items
  - Added remove photo button styles
  - Updated form layout for new fields

## Mobile Support

The photo upload uses the `capture="environment"` attribute on the file input, which:
- Opens the rear camera on mobile devices when available
- Falls back to file picker on desktop or if camera is unavailable
- Works with multiple file selection

## Setup Instructions

1. **Update Database:**
   ```bash
   # Run the update script in MySQL Workbench or command line
   mysql -u root -p mahindra_sales < database/update_tractors_table.sql
   ```

2. **Install Dependencies:**
   ```bash
   cd server
   npm install
   # multer should already be installed, but if not:
   npm install multer
   ```

3. **Restart Backend Server:**
   ```bash
   cd server
   npm start
   ```

4. **Restart Frontend (if needed):**
   ```bash
   npm run dev
   ```

5. **Create Uploads Directory:**
   The directory `server/uploads/tractors/` will be created automatically when the server starts.

## Testing

1. Navigate to "Add Existing Tractor Owner" page
2. Fill in customer details
3. For each tractor:
   - Select Brand (required)
   - Select Model (required)
   - **Select Purpose for Use (required)** - New dropdown
   - Fill in Purchased From (optional)
   - Fill in Purchase Price (optional)
   - **Upload Photos (optional)** - Click to open camera or file picker
   - **Add Notes (optional)** - Type any additional information
4. Submit the form

## File Storage

Photos are stored in:
- **Local Path:** `server/uploads/tractors/`
- **URL Path:** `/uploads/tractors/{filename}`
- **Database:** Photo URLs stored in `tractor_photos` table

**Note:** For production, consider using cloud storage (AWS S3, Cloudinary, etc.) instead of local file storage.

## Notes

- Maximum file size: 5MB per image
- Allowed formats: jpeg, jpg, png, gif, webp
- Maximum 10 photos per tractor (can be adjusted in `server/routes/upload.js`)
- Photos are uploaded before the customer/tractor is created
- If photo upload fails, the form submission continues without photos

