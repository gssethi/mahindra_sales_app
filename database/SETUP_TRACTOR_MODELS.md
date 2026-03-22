# Setting Up Tractor Models Table

## Step 1: Create the Table

Run the `tractor_models.sql` file in MySQL Workbench or command line:

```sql
-- The table creation is already in schema.sql
-- Just run the INSERT statements from tractor_models.sql
```

Or run the entire file:
```bash
mysql -u root -p mahindra_sales < database/tractor_models.sql
```

## Step 2: Verify the Data

Check if models were inserted:
```sql
USE mahindra_sales;

-- Count models by brand
SELECT brand, COUNT(*) as model_count 
FROM tractor_models 
GROUP BY brand 
ORDER BY brand;

-- View Mahindra models
SELECT * FROM tractor_models WHERE brand = 'Mahindra' ORDER BY series, model_name;
```

## Step 3: Test the API

Once the server is running, test the endpoints:

```bash
# Get all brands
curl http://localhost:3001/api/tractor-models/brands

# Get Mahindra models
curl http://localhost:3001/api/tractor-models/brand/Mahindra
```

## Benefits

- ✅ Models stored in database (not hardcoded)
- ✅ Easy to add/update models without code changes
- ✅ Models can be managed via admin panel (future feature)
- ✅ Searchable dropdowns work with database data

## Adding New Models

To add new models, use SQL:
```sql
INSERT INTO tractor_models (brand, model_name, series, hp_range)
VALUES ('Mahindra', 'New Model Name', 'Series Name', 'HP Range')
ON DUPLICATE KEY UPDATE model_name=model_name;
```

