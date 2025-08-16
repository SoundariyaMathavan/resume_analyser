-- Resume Analysis Database Schema for PostgreSQL (Fixed Order)

-- 1. Create users table first
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create resume_analyses table
CREATE TABLE IF NOT EXISTS resume_analyses (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    analysis_data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create resume_templates table
CREATE TABLE IF NOT EXISTS resume_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    template_data JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create user_resume_analyses table (after both users and resume_analyses exist)
CREATE TABLE IF NOT EXISTS user_resume_analyses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    analysis_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (analysis_id) REFERENCES resume_analyses(id) ON DELETE CASCADE
);

-- 5. Create indexes
CREATE INDEX IF NOT EXISTS idx_resume_analyses_created_at ON resume_analyses(created_at);
CREATE INDEX IF NOT EXISTS idx_resume_analyses_filename ON resume_analyses(filename);
CREATE INDEX IF NOT EXISTS idx_user_resume_analyses_user_id ON user_resume_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_resume_analyses_analysis_id ON user_resume_analyses(analysis_id);

-- 6. Insert default templates
INSERT INTO resume_templates (name, description, template_data) VALUES 
(
    'Classic ATS Template',
    'Simple, clean template optimized for ATS systems',
    '{
        "sections": ["Contact", "Summary", "Experience", "Education", "Skills"],
        "formatting": {
            "font": "Arial or Calibri",
            "fontSize": "11-12pt",
            "margins": "0.5-1 inch",
            "bullets": "Simple bullets (•)",
            "headers": "Bold, left-aligned"
        },
        "tips": [
            "Use standard section headers",
            "Avoid graphics and images",
            "Use simple bullet points",
            "Keep formatting consistent",
            "Use keywords from job description"
        ]
    }'
),
(
    'Technical Resume Template',
    'Template optimized for technical positions',
    '{
        "sections": ["Contact", "Technical Skills", "Experience", "Projects", "Education"],
        "formatting": {
            "font": "Arial or Calibri",
            "fontSize": "11-12pt",
            "margins": "0.5-1 inch",
            "bullets": "Simple bullets (•)",
            "headers": "Bold, left-aligned"
        },
        "tips": [
            "Lead with technical skills",
            "Include relevant programming languages",
            "Highlight specific technologies used",
            "Quantify achievements with metrics",
            "Include links to portfolio/GitHub"
        ]
    }'
);

-- 7. Create function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 8. Create triggers (after function exists)
CREATE TRIGGER update_resume_analyses_updated_at 
    BEFORE UPDATE ON resume_analyses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resume_templates_updated_at 
    BEFORE UPDATE ON resume_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
