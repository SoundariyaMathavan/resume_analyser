-- Resume Analysis Database Schema

-- Create resume_analyses table
CREATE TABLE IF NOT EXISTS resume_analyses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    analysis_data JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_filename (filename)
);

-- Create user_resume_analyses table to link analyses to users (if needed)
CREATE TABLE IF NOT EXISTS user_resume_analyses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    analysis_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (analysis_id) REFERENCES resume_analyses(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_analysis_id (analysis_id)
);

-- Create resume_templates table for ATS-friendly templates
CREATE TABLE IF NOT EXISTS resume_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    template_data JSON NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert some default ATS-friendly templates
INSERT INTO resume_templates (name, description, template_data) VALUES 
(
    'Classic ATS Template',
    'Simple, clean template optimized for ATS systems',
    JSON_OBJECT(
        'sections', JSON_ARRAY('Contact', 'Summary', 'Experience', 'Education', 'Skills'),
        'formatting', JSON_OBJECT(
            'font', 'Arial or Calibri',
            'fontSize', '11-12pt',
            'margins', '0.5-1 inch',
            'bullets', 'Simple bullets (•)',
            'headers', 'Bold, left-aligned'
        ),
        'tips', JSON_ARRAY(
            'Use standard section headers',
            'Avoid graphics and images',
            'Use simple bullet points',
            'Keep formatting consistent',
            'Use keywords from job description'
        )
    )
),
(
    'Technical Resume Template',
    'Template optimized for technical positions',
    JSON_OBJECT(
        'sections', JSON_ARRAY('Contact', 'Technical Skills', 'Experience', 'Projects', 'Education'),
        'formatting', JSON_OBJECT(
            'font', 'Arial or Calibri',
            'fontSize', '11-12pt',
            'margins', '0.5-1 inch',
            'bullets', 'Simple bullets (•)',
            'headers', 'Bold, left-aligned'
        ),
        'tips', JSON_ARRAY(
            'Lead with technical skills',
            'Include relevant programming languages',
            'Highlight specific technologies used',
            'Quantify achievements with metrics',
            'Include links to portfolio/GitHub'
        )
    )
);