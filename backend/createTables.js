const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://neondb_owner:npg_b6u1JpyYcRGi@ep-empty-sound-adbr126b-pooler.c-2.us-east-1.aws.neon.tech/app_db?sslmode=require&channel_binding=require';

async function createTables() {
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('🔌 Connecting to Neon PostgreSQL...');
    await client.connect();
    console.log('✅ Connected successfully!');
    
    // Read the schema file
    const schemaPath = path.join(__dirname, 'postgres_schema_fixed.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📋 Executing database schema...');
    
    // Split the SQL into individual statements
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const statement of statements) {
      try {
        if (statement.trim()) {
          await client.query(statement);
          successCount++;
          console.log(`✅ Executed: ${statement.substring(0, 50)}...`);
        }
      } catch (err) {
        errorCount++;
        console.error(`❌ Error executing: ${statement.substring(0, 50)}...`);
        console.error(`   Error: ${err.message}`);
      }
    }
    
    console.log(`\n📊 Schema Execution Summary:`);
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    
    // Verify tables were created
    console.log('\n🔍 Verifying tables...');
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    if (tablesResult.rows.length > 0) {
      console.log('📋 Tables created successfully:');
      tablesResult.rows.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
    } else {
      console.log('❌ No tables found!');
    }
    
    // Check if templates were inserted
    const templatesResult = await client.query('SELECT COUNT(*) as count FROM resume_templates');
    console.log(`📝 Resume templates: ${templatesResult.rows[0].count}`);
    
  } catch (err) {
    console.error('❌ Fatal error:', err.message);
    console.error('Full error:', err);
  } finally {
    await client.end();
    console.log('\n🔌 Connection closed');
  }
}

createTables();
