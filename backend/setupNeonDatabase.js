require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  console.log('🔧 Setting up Neon PostgreSQL database...');
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    // Test connection
    console.log('📡 Testing database connection...');
    const testResult = await pool.query('SELECT NOW()');
    console.log('✅ Connected to Neon PostgreSQL database at:', testResult.rows[0].now);

    // Read and execute schema
    console.log('📄 Reading database schema...');
    const schemaPath = path.join(__dirname, 'postgres_schema_fixed.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('🏗️  Creating tables and indexes...');
    await pool.query(schemaSQL);
    console.log('✅ Database schema created successfully!');

    // Verify tables were created
    console.log('🔍 Verifying tables...');
    const tablesResult = await pool.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename;
    `);

    console.log('📋 Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.tablename}`);
    });

    console.log('\n🎉 Neon database setup completed successfully!');
    console.log('🚀 You can now start your application with: npm run start:postgres');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    if (error.message.includes('already exists')) {
      console.log('ℹ️  Some tables may already exist. This is normal if you\'ve run this script before.');
    }
  } finally {
    await pool.end();
  }
}

// Run the setup
setupDatabase();