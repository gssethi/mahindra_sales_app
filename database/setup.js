// ============================================
// Database Setup Script (Node.js)
// Run this to automatically set up the database
// ============================================

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupDatabase() {
  try {
    console.log('🚀 Mahindra Tractor Sales - Database Setup\n');
    
    // Get database credentials
    const host = await question('MySQL host [localhost]: ') || 'localhost';
    const port = await question('MySQL port [3306]: ') || '3306';
    const user = await question('MySQL username [root]: ') || 'root';
    const password = await question('MySQL password: ');
    const database = await question('Database name [mahindra_sales]: ') || 'mahindra_sales';
    
    console.log('\n⏳ Connecting to MySQL...');
    
    // Connect to MySQL (without database first)
    const connection = await mysql.createConnection({
      host,
      port: parseInt(port),
      user,
      password
    });
    
    console.log('✅ Connected to MySQL\n');
    
    // Create database
    console.log(`📦 Creating database: ${database}...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE ${database}`);
    console.log('✅ Database created\n');
    
    // Read and execute schema
    console.log('📋 Creating tables...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Remove CREATE DATABASE and USE statements if present
    const cleanedSchema = schema
      .replace(/CREATE DATABASE.*?;/gi, '')
      .replace(/USE.*?;/gi, '');
    
    // Split by semicolons and execute each statement
    const statements = cleanedSchema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.query(statement);
        } catch (error) {
          // Ignore errors for duplicate key inserts
          if (!error.message.includes('Duplicate entry')) {
            console.warn(`⚠️  Warning: ${error.message}`);
          }
        }
      }
    }
    
    console.log('✅ Tables created\n');
    
    // Ask about seed data
    const loadSeed = await question('Load sample seed data? (y/n) [n]: ') || 'n';
    
    if (loadSeed.toLowerCase() === 'y') {
      console.log('🌱 Loading seed data...');
      const seedPath = path.join(__dirname, 'seed_data.sql');
      const seed = fs.readFileSync(seedPath, 'utf8');
      
      const seedStatements = seed
        .replace(/USE.*?;/gi, '')
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      for (const statement of seedStatements) {
        if (statement.trim()) {
          try {
            await connection.query(statement);
          } catch (error) {
            if (!error.message.includes('Duplicate entry')) {
              console.warn(`⚠️  Warning: ${error.message}`);
            }
          }
        }
      }
      
      console.log('✅ Seed data loaded\n');
    }
    
    // Show summary
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📊 Database Setup Complete!\n');
    console.log(`Database: ${database}`);
    console.log(`Tables created: ${tables.length}`);
    console.log('\nTables:');
    tables.forEach(table => {
      console.log(`  - ${Object.values(table)[0]}`);
    });
    
    await connection.end();
    rl.close();
    
    console.log('\n✅ Setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Update database/config.js with your credentials');
    console.log('2. Install backend dependencies');
    console.log('3. Start building your API');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

// Run setup
setupDatabase();

