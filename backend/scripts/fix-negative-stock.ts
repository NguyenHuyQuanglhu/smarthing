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

async function fixNegativeStock() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to database');

    // Fix negative stock_quantity
    const result = await pool.request().query(`
      UPDATE Products SET stock_quantity = 0 WHERE stock_quantity < 0
    `);
    console.log(`Fixed ${result.rowsAffected[0]} products with negative stock`);

    // Fix negative prices (if any)
    const priceResult = await pool.request().query(`
      UPDATE Products SET cost_price = 0 WHERE cost_price < 0;
      UPDATE Products SET selling_price = 0 WHERE selling_price < 0;
    `);
    console.log('Fixed negative prices');

    await pool.close();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixNegativeStock();
