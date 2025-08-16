require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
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

// Connect to MySQL (from env)
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'app_db'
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
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: validation.errors.join(', ') });
    }

    // Parse the resume file
    const parsedData = await fileParser.parseFile(filePath, fileType);
    const cleanedText = fileParser.cleanText(parsedData.text);
    
    // Extract sections
    const sections = fileParser.extractSections(cleanedText);
    
    // Analyze the resume
    const analysis = await resumeAnalyzer.analyzeResume(cleanedText, jobDescription);
    
    // Add file metadata to analysis
    analysis.fileInfo = {
      originalName: req.file.originalname,
      size: req.file.size,
      type: fileType,
      pages: parsedData.pages,
      wordCount: parsedData.metadata.wordCount,
      characterCount: parsedData.metadata.characterCount
    };
    
    analysis.sections.extracted = sections;

    // Save analysis to database (optional)
    const analysisData = JSON.stringify(analysis);
    db.query(
      'INSERT INTO resume_analyses (filename, file_size, analysis_data, created_at) VALUES (?, ?, ?, NOW())',
      [req.file.originalname, req.file.size, analysisData],
      (err, result) => {
        if (err) {
          console.error('Database error:', err);
          // Continue without saving to DB
        }
      }
    );

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    incrementUsageForIp(ip);
    res.json({
      success: true,
      analysis: analysis,
      message: 'Resume analyzed successfully'
    });

  } catch (error) {
    console.error('Analysis error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      error: 'Failed to analyze resume', 
      details: error.message 
    });
  }
});

// Text-based resume analysis endpoint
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
    const { resumeText, jobDescription = '' } = req.body;
    
    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Resume text is required' });
    }

    const cleanedText = fileParser.cleanText(resumeText);
    const sections = fileParser.extractSections(cleanedText);
    const analysis = await resumeAnalyzer.analyzeResume(cleanedText, jobDescription);
    
    analysis.sections.extracted = sections;
    analysis.fileInfo = {
      type: 'text',
      wordCount: cleanedText.split(/\s+/).length,
      characterCount: cleanedText.length
    };

    incrementUsageForIp(ip);
    res.json({
      success: true,
      analysis: analysis,
      message: 'Resume text analyzed successfully'
    });

  } catch (error) {
    console.error('Text analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze resume text', 
      details: error.message 
    });
  }
});

// Usage endpoint (basic, IP-based demo)
app.get('/api/usage', (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const used = getUsageForIp(ip);
  res.json({ success: true, used, limit: FREE_ANALYSES_LIMIT });
});

// Stripe removed per user request; Razorpay only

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

// Get analysis history endpoint
app.get('/api/analysis-history', (req, res) => {
  db.query(
    'SELECT id, filename, file_size, created_at, JSON_EXTRACT(analysis_data, "$.overallScore") as score FROM resume_analyses ORDER BY created_at DESC LIMIT 20',
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, history: results });
    }
  );
});

// Get specific analysis endpoint
app.get('/api/analysis/:id', (req, res) => {
  const { id } = req.params;
  
  db.query(
    'SELECT * FROM resume_analyses WHERE id = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Analysis not found' });
      }
      
      const analysis = results[0];
      analysis.analysis_data = JSON.parse(analysis.analysis_data);
      
      res.json({ success: true, analysis: analysis });
    }
  );
});

// Signup route
app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).send('All fields are required');
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
      (err) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).send('Email already exists');
          }
          return res.status(500).send('Database error: ' + err.message);
        }
        res.send('Signup successful!');
      }
    );
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});
// Login route
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).send('Database error');

    if (results.length === 0) {
      return res.status(401).send('Invalid email or password');
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).send('Invalid email or password');
    }

    res.send(`Welcome back, ${user.username}!`);
  });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));