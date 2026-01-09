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

async function listPokemonProducts() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to database\n');

    // Get Pokemon store
    const store = await pool.request().query(`
      SELECT id, store_name, slug FROM OnlineStores WHERE slug = 'pokemon'
    `);
    
    if (store.recordset.length === 0) {
      console.log('Pokemon store not found!');
      return;
    }
    
    const storeId = store.recordset[0].id;
    console.log(`Pokemon Store ID: ${storeId}\n`);

    // Get all products in Pokemon store
    const products = await pool.request()
      .input('storeId', sql.UniqueIdentifier, storeId)
      .query(`
        SELECT op.id as online_product_id, p.id as product_id, p.name, p.stock_quantity, op.online_price
        FROM OnlineProducts op
        LEFT JOIN Products p ON op.product_id = p.id
        WHERE op.online_store_id = @storeId AND op.is_published = 1
        ORDER BY p.name
      `);

    console.log('Products in Pokemon Store:');
    console.log('='.repeat(70));
    products.recordset.forEach((p, i) => {
      console.log(`${i+1}. ${p.name}`);
      console.log(`   Stock: ${p.stock_quantity || 0} | Price: ${p.online_price?.toLocaleString()} VND`);
    });
    console.log('='.repeat(70));
    console.log(`Total: ${products.recordset.length} products`);

    await pool.close();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

listPokemonProducts();
