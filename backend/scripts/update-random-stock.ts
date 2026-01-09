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

async function updateRandomStock() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to database');

    // Get all products
    const products = await pool.request().query(`SELECT id, name FROM Products`);
    console.log(`Found ${products.recordset.length} products`);

    // Update each product with random stock (10-100)
    for (const product of products.recordset) {
      const randomStock = Math.floor(Math.random() * 91) + 10; // 10-100
      await pool.request()
        .input('id', sql.UniqueIdentifier, product.id)
        .input('stock', sql.Int, randomStock)
        .query(`UPDATE Products SET stock_quantity = @stock WHERE id = @id`);
      console.log(`Updated ${product.name}: ${randomStock} items`);
    }

    console.log('\nDone! All products updated with random stock.');
    await pool.close();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

updateRandomStock();
