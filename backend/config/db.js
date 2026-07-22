/* ==========================================================================
   Smart Notes Organizer - Auto-Init MySQL Database Pool Connection
   ========================================================================== */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT) || 3306,
};

const dbName = process.env.DB_NAME || 'smart_notes_db';

// Create Pool with Auto Database Setup
async function initDatabase() {
  try {
    // 1. Connect without DB selected to ensure database exists
    const rootConn = await mysql.createConnection(dbConfig);
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await rootConn.end();

    // 2. Create target database pool
    const pool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Auto-execute schema script
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      const conn = await pool.getConnection();
      const statements = schemaSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
      for (const statement of statements) {
        if (statement.toLowerCase().startsWith('use')) continue;
        await conn.query(statement);
      }
      conn.release();
    }

    // 4. Auto-execute seed script if database tables are empty
    const seedPath = path.join(__dirname, '../database/seed.sql');
    if (fs.existsSync(seedPath)) {
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      const conn = await pool.getConnection();
      const [userRows] = await conn.query('SELECT COUNT(*) as count FROM users');
      if (userRows[0].count === 0) {
        const statements = seedSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
        for (const statement of statements) {
          if (statement.toLowerCase().startsWith('use')) continue;
          await conn.query(statement);
        }
        console.log(`✅ Seeded MySQL Database with initial demonstration data!`);
      }
      conn.release();
    }

    console.log(`✅ Connected successfully & initialized MySQL Database: '${dbName}'`);
    return pool;
  } catch (err) {
    console.warn(`⚠️ Warning: MySQL Connection Error: ${err.message}`);
    // Fallback pool connection
    return mysql.createPool({ ...dbConfig, database: dbName });
  }
}

// Global Pool Proxy
let poolPromise = initDatabase();

module.exports = {
  query: async (...args) => {
    const pool = await poolPromise;
    return pool.query(...args);
  },
  getConnection: async () => {
    const pool = await poolPromise;
    return pool.getConnection();
  }
};
