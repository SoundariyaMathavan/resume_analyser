const axios = require('axios');

const API_BASE = 'http://localhost:5000';

async function testPostgresAnalysis() {
  console.log('🧪 Testing PostgreSQL Resume Analysis...\n');
  
  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing Health Check...');
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✅ Health Check:', healthResponse.data);
    
    // Test 2: Usage Information
    console.log('\n2️⃣ Testing Usage Information...');
    const usageResponse = await axios.get(`${API_BASE}/api/usage`);
    console.log('✅ Usage Info:', usageResponse.data);
    
    // Test 3: Text Analysis
    console.log('\n3️⃣ Testing Text Analysis...');
    const sampleResume = `
      John Doe
      Software Engineer
      
      EXPERIENCE:
      Senior Developer at Tech Corp (2020-2023)
      - Developed web applications using React and Node.js
      - Led team of 5 developers
      - Improved system performance by 40%
      
      SKILLS:
      JavaScript, React, Node.js, Python, SQL
      
      EDUCATION:
      Bachelor's in Computer Science, University of Tech
    `;
    
    const analysisResponse = await axios.post(`${API_BASE}/api/analyze-text`, {
      text: sampleResume,
      jobDescription: 'Software Engineer with React and Node.js experience'
    });
    
    console.log('✅ Text Analysis Result:');
    console.log('   - Overall Score:', analysisResponse.data.analysis.overallScore);
    console.log('   - Sections Score:', analysisResponse.data.analysis.sections.score);
    console.log('   - Keywords Score:', analysisResponse.data.analysis.keywordMatch.score);
    console.log('   - ATS Score:', analysisResponse.data.analysis.atsCompatibility.score);
    
    // Test 4: Analysis History
    console.log('\n4️⃣ Testing Analysis History...');
    const historyResponse = await axios.get(`${API_BASE}/api/analysis-history`);
    console.log('✅ Analysis History:', historyResponse.data.history.length, 'entries');
    
    // Test 5: Updated Usage
    console.log('\n5️⃣ Testing Updated Usage...');
    const updatedUsageResponse = await axios.get(`${API_BASE}/api/usage`);
    console.log('✅ Updated Usage:', updatedUsageResponse.data);
    
    console.log('\n🎉 All PostgreSQL tests passed successfully!');
    console.log('📊 Database: Neon PostgreSQL');
    console.log('🔌 API: Running on localhost:5000');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testPostgresAnalysis();
