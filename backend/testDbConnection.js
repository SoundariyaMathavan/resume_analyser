const { Client } = require('pg');

const connectionString = 'postgresql://neondb_owner:npg_b6u1JpyYcRGi@ep-empty-sound-adbr126b-pooler.c-2.us-east-1.aws.neon.tech/app_db?sslmode=require&channel_binding=require';

async function testConnection() {
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('🔌 Attempting to connect to Neon PostgreSQL...');
    await client.connect();
    console.log('✅ Successfully connected to Neon PostgreSQL!');
    
    // Test a simple query
    const result = await client.query('SELECT NOW() as current_time, version() as db_version');
    console.log('📊 Database Info:');
    console.log('   Current Time:', result.rows[0].current_time);
    console.log('   Version:', result.rows[0].db_version.split('\n')[0]);
    
    // Test if our tables exist
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    if (tablesResult.rows.length > 0) {
      console.log('📋 Existing Tables:');
      tablesResult.rows.forEach(row => {
        console.log('   -', row.table_name);
      });
    } else {
      console.log('📋 No tables found in the database');
    }
    
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.error('Full error:', err);
  } finally {
    await client.end();
    console.log('🔌 Connection closed');
  }
}

testConnection();
