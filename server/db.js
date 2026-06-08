const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

let dbType = 'sqlite'; // Default fallback
let mysqlConn = null;
let sqliteDb = null;

async function initDb() {
  const useMysql = process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME;
  
  if (useMysql) {
    try {
      console.log('Attempting to connect to MySQL...');
      mysqlConn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 3306
      });
      dbType = 'mysql';
      console.log('Successfully connected to MySQL database.');
    } catch (err) {
      console.warn('MySQL connection failed. Error:', err.message);
      console.warn('Falling back to local SQLite database...');
      setupSqlite();
    }
  } else {
    console.log('No MySQL configuration found in env. Setting up SQLite database...');
    setupSqlite();
  }

  await runMigrations();
}

function setupSqlite() {
  dbType = 'sqlite';
  const dbDir = path.join(__dirname, '../database');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.join(dbDir, 'tours.db');
  
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Failed to open SQLite database:', err.message);
    } else {
      console.log('SQLite database opened at:', dbPath);
    }
  });
}

// Unified query function
async function query(sql, params = []) {
  if (dbType === 'mysql') {
    const [rows] = await mysqlConn.execute(sql, params);
    return rows;
  } else {
    return new Promise((resolve, reject) => {
      // Map MySQL placeholder index-based parameters if needed (sqlite uses standard ? too)
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
}

// Unified run statement (INSERT, UPDATE, DELETE)
async function run(sql, params = []) {
  if (dbType === 'mysql') {
    const [result] = await mysqlConn.execute(sql, params);
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.run(sql, params, function (err) {
        if (err) reject(err);
        else {
          resolve({
            insertId: this.lastID,
            affectedRows: this.changes
          });
        }
      });
    });
  }
}

async function runMigrations() {
  try {
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      console.error('Migration schema.sql not found!');
      return;
    }
    
    let schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    if (dbType === 'sqlite') {
      // Convert MySQL schema to SQLite compatible syntax
      schemaSql = schemaSql
        .replace(/\bINT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/TINYINT\(1\)/gi, 'INTEGER')
        .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
        .replace(/\bTIMESTAMP\s+DEFAULT\s+CURRENT_TIMESTAMP\b/gi, 'DATETIME DEFAULT CURRENT_TIMESTAMP')
        .replace(/\bINT\b/gi, 'INTEGER');
      
      // Execute each table creation individually in SQLite
      const statements = schemaSql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);
        
      for (const statement of statements) {
        await new Promise((resolve, reject) => {
          sqliteDb.run(statement, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
      console.log('SQLite tables initialized successfully.');
    } else {
      // Execute multi-statement for MySQL
      // Note: mysql2 execute doesn't support multiple statements by default unless enabled, 
      // so we split by semicolon as well
      const statements = schemaSql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);
        
      for (const statement of statements) {
        await mysqlConn.query(statement);
      }
      console.log('MySQL tables initialized successfully.');
    }
    
    // Seed default data if database is empty
    await seedDefaultData();
    
  } catch (err) {
    console.error('Migration error:', err.message);
  }
}

async function seedDefaultData() {
  const users = await query('SELECT count(*) as count FROM users');
  const count = users[0].count;
  
  if (count === 0) {
    console.log('Database is empty. Seeding initial/demo data...');
    const seedPath = path.join(__dirname, '../database/seed.sql');
    if (fs.existsSync(seedPath)) {
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      
      // Split and run each statement
      const statements = seedSql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);
        
      for (const statement of statements) {
        try {
          if (dbType === 'sqlite') {
            await new Promise((resolve, reject) => {
              sqliteDb.run(statement, (err) => {
                if (err) reject(err);
                else resolve();
              });
            });
          } else {
            await mysqlConn.query(statement);
          }
        } catch (e) {
          // Ignore duplicate insert errors during seeding
          if (!e.message.includes('UNIQUE') && !e.message.includes('Duplicate')) {
            console.warn('Seeding statement failed:', statement.substring(0, 100), '\nError:', e.message);
          }
        }
      }
      console.log('Initial data seeded successfully.');
    } else {
      console.warn('seed.sql not found. Skipping seed.');
    }
  }
}

module.exports = {
  initDb,
  query,
  run,
  getDbType: () => dbType
};
