import 'dotenv/config';
import sql from 'mssql';

const config: sql.config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'SmartInventory',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function updateStock() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to database');

    // Update all products to have stock_quantity = 100
    const result = await pool.request().query(`
      UPDATE Products SET stock_quantity = 100 WHERE stock_quantity = 0 OR stock_quantity IS NULL
    `);

    console.log(`Updated ${result.rowsAffected[0]} products with stock_quantity = 100`);

    await pool.close();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

updateStock();
