// ============================================
// Database Configuration Example
// Copy this file to config.js and update with your credentials
// ============================================

module.exports = {
  development: {
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '', // Your MySQL root password (leave empty if no password)
    database: 'mahindra_sales',
    connectionLimit: 10,
    charset: 'utf8mb4'
  },
  
  production: {
    host: 'localhost', // GoDaddy will provide this (usually localhost)
    port: 3306,
    user: 'your_godaddy_db_user',
    password: 'your_godaddy_db_password',
    database: 'your_godaddy_db_name',
    connectionLimit: 10,
    charset: 'utf8mb4'
  }
};

