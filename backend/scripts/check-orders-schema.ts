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

async function checkSchema() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to database');

    // Check OnlineOrders schema
    const orderSchema = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'OnlineOrders'
      ORDER BY ORDINAL_POSITION
    `);
    console.log('\nOnlineOrders columns:');
    console.table(orderSchema.recordset);

    // Check OnlineOrderItems schema
    const itemSchema = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'OnlineOrderItems'
      ORDER BY ORDINAL_POSITION
    `);
    console.log('\nOnlineOrderItems columns:');
    console.table(itemSchema.recordset);

    await pool.close();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkSchema();
