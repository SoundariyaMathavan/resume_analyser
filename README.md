<<<<<<< HEAD
# 🚀 AI-Powered Resume Analyzer

A sophisticated resume analysis platform that uses advanced NLP and AI to provide comprehensive resume insights, ATS compatibility scoring, and professional recommendations.

## ✨ Features

### 🔍 **Smart Resume Analysis**
- **AI-Powered NLP**: Advanced natural language processing using OpenAI GPT models
- **Multi-Format Support**: PDF, DOC, DOCX, and TXT file parsing
- **ATS Compatibility**: Optimized for Applicant Tracking Systems
- **Keyword Matching**: Intelligent job description alignment

### 📊 **Comprehensive Scoring**
- **Overall Score**: Holistic resume evaluation
- **Section Analysis**: Detailed breakdown of each resume section
- **Skills Assessment**: Technical and soft skills evaluation
- **Experience Rating**: Professional experience analysis

### 💼 **Business Model**
- **Free Tier**: 3 free analyses per IP address
- **Premium Features**: Unlimited analyses with advanced insights
- **Payment Integration**: Razorpay payment gateway
- **Usage Tracking**: IP-based usage monitoring

### 🎨 **Modern UI/UX**
- **Responsive Design**: Mobile-first approach
- **Beautiful Animations**: Smooth transitions and interactions
- **Professional Layout**: Clean, business-oriented interface
- **Dark/Light Themes**: Customizable appearance

## 🏗️ Architecture

### **Backend (Node.js/Express)**
- **Database**: Neon PostgreSQL (Cloud-hosted)
- **File Processing**: PDF parsing, document conversion
- **AI Integration**: OpenAI API for enhanced insights
- **Authentication**: Secure user management
- **API Endpoints**: RESTful API design

### **Frontend (React)**
- **Component-Based**: Modular, reusable components
- **State Management**: Context API for authentication
- **Routing**: React Router for navigation
- **Styling**: Modern CSS with animations
- **Responsive**: Mobile and desktop optimized

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL database (Neon recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd sqlworking
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   # Backend (.env)
   DB_HOST=your_db_host
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   OPENAI_API_KEY=your_openai_key
   RAZORPAY_KEY_ID=your_razorpay_key
   RAZORPAY_KEY_SECRET=your_razorpay_secret
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm run start:postgres
   ```

6. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```

## 📁 Project Structure

```
sqlworking/
├── backend/                 # Backend server
│   ├── server.js           # Main server file (MySQL)
│   ├── server_postgres.js  # PostgreSQL server
│   ├── resumeAnalyzer.js   # AI analysis logic
│   ├── fileParser.js       # File parsing utilities
│   ├── database_schema.sql # MySQL schema
│   ├── postgres_schema.sql # PostgreSQL schema
│   └── package.json        # Backend dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # Context providers
│   │   ├── config.js       # Configuration
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
└── README.md               # This file
```

## 🔧 Configuration

### Database Setup
The project supports both MySQL and PostgreSQL:

- **MySQL**: Use `server.js` and `database_schema.sql`
- **PostgreSQL**: Use `server_postgres.js` and `postgres_schema.sql`

### Environment Variables
```bash
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=app_db

# OpenAI
OPENAI_API_KEY=your_api_key

# Razorpay
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# App Configuration
PORT=5000
FREE_ANALYSES_LIMIT=3
```

## 📊 API Endpoints

### Resume Analysis
- `POST /api/analyze-resume` - Upload and analyze resume
- `POST /api/analyze-text` - Analyze text-based resume
- `GET /api/analysis-history` - Get analysis history
- `GET /api/usage` - Check usage limits

### Authentication
- `POST /signup` - User registration
- `POST /login` - User authentication

### Payment
- `POST /api/razorpay/order` - Create payment order

### Health Check
- `GET /health` - Server status

## 🎯 Usage Examples

### Analyze Resume File
```javascript
const formData = new FormData();
formData.append('resume', file);
formData.append('jobDescription', 'Software Engineer with React experience');

const response = await fetch('/api/analyze-resume', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log('Analysis Score:', result.analysis.overallScore);
```

### Analyze Text
```javascript
const response = await fetch('/api/analyze-text', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'John Doe\nSoftware Engineer\n...',
    jobDescription: 'React Developer'
  })
});
```

## 🔒 Security Features

- **Password Hashing**: bcrypt encryption
- **Input Validation**: Comprehensive sanitization
- **File Type Restrictions**: Secure file uploads
- **Rate Limiting**: Usage-based restrictions
- **Environment Variables**: Secure configuration

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables
2. Install dependencies: `npm install`
3. Start server: `npm run start:postgres`
4. Use PM2 for production: `pm2 start server_postgres.js`

### Frontend Deployment
1. Build production: `npm run build`
2. Deploy `build/` folder to your hosting service
3. Configure API base URL in `src/config.js`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## 🔮 Roadmap

- [ ] **Advanced AI Models**: Integration with more AI services
- [ ] **Resume Templates**: ATS-optimized template library
- [ ] **Interview Prep**: AI-powered interview questions
- [ ] **Career Insights**: Industry-specific recommendations
- [ ] **Multi-language Support**: International resume analysis
- [ ] **Mobile App**: Native mobile application
- [ ] **API Documentation**: Swagger/OpenAPI integration

---

**Built with ❤️ using Node.js, React, and AI technologies**
=======
# resume_analyser
>>>>>>> ee3573d84507c028ba2668d6ab097ea630ca12c8
