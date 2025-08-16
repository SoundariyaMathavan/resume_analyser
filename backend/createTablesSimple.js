const { Client } = require('pg');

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
    
    console.log('📋 Creating tables...');
    
    // 1. Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');
    
    // 2. Create resume_analyses table
    await client.query(`
      CREATE TABLE IF NOT EXISTS resume_analyses (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        file_size INTEGER NOT NULL,
        analysis_data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Resume analyses table created');
    
    // 3. Create resume_templates table
    await client.query(`
      CREATE TABLE IF NOT EXISTS resume_templates (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        template_data JSONB NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Resume templates table created');
    
    // 4. Create user_resume_analyses table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_resume_analyses (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        analysis_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (analysis_id) REFERENCES resume_analyses(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ User resume analyses table created');
    
    // 5. Create indexes
    await client.query('CREATE INDEX IF NOT EXISTS idx_resume_analyses_created_at ON resume_analyses(created_at)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_resume_analyses_filename ON resume_analyses(filename)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_user_resume_analyses_user_id ON user_resume_analyses(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_user_resume_analyses_analysis_id ON user_resume_analyses(analysis_id)');
    console.log('✅ Indexes created');
    
    // 6. Insert default templates
    await client.query(`
      INSERT INTO resume_templates (name, description, template_data) VALUES 
      (
        'Classic ATS Template',
        'Simple, clean template optimized for ATS systems',
        '{"sections": ["Contact", "Summary", "Experience", "Education", "Skills"], "formatting": {"font": "Arial or Calibri", "fontSize": "11-12pt", "margins": "0.5-1 inch", "bullets": "Simple bullets (•)", "headers": "Bold, left-aligned"}, "tips": ["Use standard section headers", "Avoid graphics and images", "Use simple bullet points", "Keep formatting consistent", "Use keywords from job description"]}'
      ),
      (
        'Technical Resume Template',
        'Template optimized for technical positions',
        '{"sections": ["Contact", "Technical Skills", "Experience", "Projects", "Education"], "formatting": {"font": "Arial or Calibri", "fontSize": "11-12pt", "margins": "0.5-1 inch", "bullets": "Simple bullets (•)", "headers": "Bold, left-aligned"}, "tips": ["Lead with technical skills", "Include relevant programming languages", "Highlight specific technologies used", "Quantify achievements with metrics", "Include links to portfolio/GitHub"]}'
      )
    `);
    console.log('✅ Default templates inserted');
    
    // 7. Verify tables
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
    }
    
    // Check template count
    const templatesResult = await client.query('SELECT COUNT(*) as count FROM resume_templates');
    console.log(`📝 Resume templates: ${templatesResult.rows[0].count}`);
    
    console.log('\n🎉 Database setup completed successfully!');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await client.end();
    console.log('\n🔌 Connection closed');
  }
}

createTables();
