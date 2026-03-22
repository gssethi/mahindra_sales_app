# How to View Uploaded Tractor Images in Browser

## Method 1: Direct URL Access

Once photos are uploaded, they are accessible via direct URL:

```
http://localhost:3001/uploads/tractors/tractor-1234567890-987654321.jpg
```

**Example:**
- Uploaded photo URL stored in DB: `/uploads/tractors/tractor-1234567890-987654321.jpg`
- Full URL: `http://localhost:3001/uploads/tractors/tractor-1234567890-987654321.jpg`

## Method 2: Display in React Component

### Display Photos for a Tractor

```jsx
import { useEffect, useState } from 'react';
import { customerAPI } from '../services/api';

function TractorPhotos({ tractorId }) {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    // Fetch customer data which includes tractor photos
    const fetchPhotos = async () => {
      try {
        const customerData = await customerAPI.getById(customerId);
        // Find the tractor and get its photos
        const tractor = customerData.tractors?.find(t => t.id === tractorId);
        if (tractor && tractor.photos) {
          setPhotos(tractor.photos);
        }
      } catch (error) {
        console.error('Error fetching photos:', error);
      }
    };
    
    fetchPhotos();
  }, [tractorId]);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  return (
    <div className="tractor-photos">
      {photos.map((photo, index) => (
        <img 
          key={index}
          src={`${API_BASE_URL}${photo.photo_url}`}
          alt={`Tractor photo ${index + 1}`}
          style={{ maxWidth: '200px', margin: '10px' }}
        />
      ))}
    </div>
  );
}
```

### Complete Example: Display All Tractors with Photos

```jsx
function CustomerDetails({ customerId }) {
  const [customer, setCustomer] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    customerAPI.getById(customerId).then(data => setCustomer(data));
  }, [customerId]);

  if (!customer) return <div>Loading...</div>;

  return (
    <div>
      <h2>{customer.first_name} {customer.last_name}</h2>
      
      {customer.tractors?.map(tractor => (
        <div key={tractor.id} className="tractor-card">
          <h3>{tractor.brand} {tractor.model}</h3>
          <p>Purpose: {tractor.purpose_for_use}</p>
          
          {/* Display Photos */}
          {tractor.photos && tractor.photos.length > 0 && (
            <div className="photos-grid">
              {tractor.photos.map((photo, idx) => (
                <img
                  key={photo.id || idx}
                  src={`${API_BASE_URL}${photo.photo_url}`}
                  alt={`${tractor.brand} ${tractor.model} - Photo ${idx + 1}`}
                  style={{
                    width: '200px',
                    height: '200px',
                    objectFit: 'cover',
                    margin: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '8px'
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
```

## Method 3: Test in Browser Console

Open browser console (F12) and run:

```javascript
// Replace with actual photo URL from database
const photoUrl = '/uploads/tractors/tractor-1234567890-987654321.jpg';
const fullUrl = `http://localhost:3001${photoUrl}`;

// Create and display image
const img = document.createElement('img');
img.src = fullUrl;
img.style.width = '400px';
img.style.border = '2px solid red';
document.body.appendChild(img);
```

## Method 4: View in Database and Test

1. **Get photo URL from database:**
   ```sql
   USE mahindra_sales;
   SELECT tractor_id, photo_url FROM tractor_photos;
   ```

2. **Copy the photo_url** (e.g., `/uploads/tractors/tractor-1234567890-987654321.jpg`)

3. **Open in browser:**
   ```
   http://localhost:3001/uploads/tractors/tractor-1234567890-987654321.jpg
   ```

## Troubleshooting

### Images Not Showing (404 Error)
- Check if file exists: `C:\Users\Gurneet\mahindra-tractor-sales\server\uploads\tractors\`
- Verify static file serving: `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))`
- Check file permissions

### Images Not Loading in React
- Make sure API_BASE_URL matches your server URL
- Check CORS settings
- Verify photo_url format (should start with `/uploads/...`)

### Image Path Issues
- **Correct:** `/uploads/tractors/filename.jpg`
- **Incorrect:** `uploads/tractors/filename.jpg` (missing leading slash)
- **Incorrect:** `C:\...\uploads\...` (absolute path won't work in browser)

## CSS Example for Photo Gallery

```css
.photos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 20px;
}

.photos-grid img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: transform 0.2s;
}

.photos-grid img:hover {
  transform: scale(1.05);
}
```

