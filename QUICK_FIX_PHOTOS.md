# Quick Fix: Photos Not Displaying

## Issue
Images load directly via URL but don't show on Customers page.

## Root Cause
Photos might not be in the API response or URL construction might be off.

## Solution

### Step 1: Check Database Photo URLs
```sql
USE mahindra_sales;
SELECT id, tractor_id, photo_url FROM tractor_photos LIMIT 5;
```

Verify `photo_url` looks like: `/uploads/tractors/tractor-1767814359035-189645407.png`

### Step 2: Check Browser Console
Open Customers page → F12 → Console tab

Look for:
- `Customer X details: {...}` - Does it have `tractors` array?
- `Tractor X (Brand Model): Y photos` - Does it show photos count?
- `Rendering photo X for ...` - Are these logs appearing?

### Step 3: Check What's Being Rendered
In browser console, run:
```javascript
// Check if photos are in the data
const customerCards = document.querySelectorAll('.customer-card');
customerCards.forEach((card, idx) => {
  console.log(`Customer ${idx + 1}:`, card);
  const tractors = card.querySelectorAll('.tractor-item');
  console.log(`  Tractors: ${tractors.length}`);
  tractors.forEach((tractor, tIdx) => {
    const photos = tractor.querySelectorAll('.tractor-photo');
    console.log(`    Tractor ${tIdx + 1}: ${photos.length} photos rendered`);
    photos.forEach((img, pIdx) => {
      console.log(`      Photo ${pIdx + 1}:`, img.src);
    });
  });
});
```

### Step 4: Verify API Response
Open Network tab (F12) → Filter: `customers` → Click on a customer request
Check the Response tab - does it include `tractors` with `photos` array?

