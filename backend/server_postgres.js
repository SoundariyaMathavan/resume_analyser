require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ResumeAnalyzer = require('./resumeAnalyzer');
const Razorpay = require('razorpay');
const FileParser = require('./fileParser');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize ML components
const resumeAnalyzer = new ResumeAnalyzer();
const fileParser = new FileParser();

// Billing and usage config
const razorpay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  : null;
const FREE_ANALYSES_LIMIT = parseInt(process.env.FREE_ANALYSES_LIMIT || '3', 10);

// Simple in-memory usage tracker by IP (for demo). For production, link to user auth/session.
const ipUsageCount = new Map();

function incrementUsageForIp(ip) {
  const count = ipUsageCount.get(ip) || 0;
  ipUsageCount.set(ip, count + 1);
}

function getUsageForIp(ip) {
  return ipUsageCount.get(ip) || 0;
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// Connect to PostgreSQL (Neon)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to Neon PostgreSQL database');
  }
});

// Resume upload and analysis endpoint
app.post('/api/analyze-resume', upload.single('resume'), async (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const used = getUsageForIp(ip);
    if (used >= FREE_ANALYSES_LIMIT) {
      return res.status(402).json({
        error: 'Free limit reached',
        code: 'PAYMENT_REQUIRED',
        message: 'You have reached your free analysis limit. Please upgrade to continue.',
        limit: FREE_ANALYSES_LIMIT
      });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { jobDescription = '' } = req.body;
    const filePath = req.file.path;
    const fileType = path.extname(req.file.originalname);

    // Validate file
    const validation = fileParser.validateFile(req.file);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Parse file content
    const content = await fileParser.parseFile(filePath, fileType);
    if (!content) {
      return res.status(400).json({ error: 'Failed to parse file content' });
    }

    // Analyze resume
    const analysis = await resumeAnalyzer.analyzeResume(content, jobDescription);
    
    // Store analysis in database
    const query = `
      INSERT INTO resume_analyses (filename, file_size, analysis_data) 
      VALUES ($1, $2, $3) 
      RETURNING id
    `;
    
    const result = await pool.query(query, [
      req.file.originalname,
      req.file.size,
      JSON.stringify(analysis)
    ]);
    
    const analysisId = result.rows[0].id;
    
    // Clean up uploaded file
    fs.unlinkSync(filePath);
    
    // Increment usage
    incrementUsageForIp(ip);
    
    res.json({
      success: true,
      message: 'Resume analyzed successfully',
      analysis: {
        ...analysis,
        id: analysisId
      }
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed', details: error.message });
  }
});

// Text-based analysis endpoint
app.post('/api/analyze-text', async (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const used = getUsageForIp(ip);
    if (used >= FREE_ANALYSES_LIMIT) {
      return res.status(402).json({
        error: 'Free limit reached',
        code: 'PAYMENT_REQUIRED',
        message: 'You have reached your free analysis limit. Please upgrade to continue.',
        limit: FREE_ANALYSES_LIMIT
      });
    }
    
    const { text, jobDescription = '' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'No text provided' });
    }

    // Analyze text
    const analysis = await resumeAnalyzer.analyzeResume(text, jobDescription);
    
    // Store analysis in database
    const query = `
      INSERT INTO resume_analyses (filename, file_size, analysis_data) 
      VALUES ($1, $2, $3) 
      RETURNING id
    `;
    
    const result = await pool.query(query, [
      'text-input.txt',
      Buffer.byteLength(text, 'utf8'),
      JSON.stringify(analysis)
    ]);
    
    const analysisId = result.rows[0].id;
    
    // Increment usage
    incrementUsageForIp(ip);
    
    res.json({
      success: true,
      message: 'Text analyzed successfully',
      analysis: {
        ...analysis,
        id: analysisId
      }
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed', details: error.message });
  }
});

// Get analysis history
app.get('/api/analysis-history', async (req, res) => {
  try {
    const query = `
      SELECT id, filename, file_size, analysis_data, created_at 
      FROM resume_analyses 
      ORDER BY created_at DESC 
      LIMIT 50
    `;
    
    const result = await pool.query(query);
    
    const history = result.rows.map(row => ({
      id: row.id,
      filename: row.filename,
      file_size: row.file_size,
      score: row.analysis_data.overallScore || 0,
      created_at: row.created_at
    }));
    
    res.json({
      success: true,
      history: history
    });
    
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Get usage information
app.get('/api/usage', (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const used = getUsageForIp(ip);
  
  res.json({
    success: true,
    used: used,
    limit: FREE_ANALYSES_LIMIT,
    remaining: Math.max(0, FREE_ANALYSES_LIMIT - used)
  });
});

// User signup endpoint
app.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Check if user already exists
    const checkQuery = 'SELECT * FROM users WHERE email = $1';
    const checkResult = await pool.query(checkQuery, [email]);
    
    if (checkResult.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Insert new user
    const insertQuery = `
      INSERT INTO users (username, email, password_hash) 
      VALUES ($1, $2, $3) 
      RETURNING id, username, email
    `;
    
    const result = await pool.query(insertQuery, [username, email, hashedPassword]);
    const newUser = result.rows[0];
    
    res.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
    
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Signup failed' });
  }
});

// User login endpoint
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    // Find user
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.rows[0];
    
    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Razorpay order creation
app.post('/api/razorpay/order', async (req, res) => {
  try {
    if (!razorpay) {
      // Return a mock order for demo purposes
      const order = {
        id: 'order_' + Date.now(),
        amount: parseInt(process.env.PRICE_CENTS || '999', 10) * 100,
        currency: 'INR',
        receipt: 'ats_pro_' + Date.now()
      };
      return res.json({ success: true, order });
    }
    
    const amountInPaise = parseInt(process.env.PRICE_CENTS || '999', 10) * 100; // cents to paise
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: 'ats_pro_' + Date.now()
    });
    
    res.json({ success: true, order });
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'Connected to Neon PostgreSQL'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
