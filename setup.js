const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up ATS Resume Analyzer...\n');

// Check if Node.js is installed
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
  console.log(`✅ Node.js detected: ${nodeVersion}`);
} catch (error) {
  console.error('❌ Node.js is not installed. Please install Node.js first.');
  process.exit(1);
}

// Check if npm is installed
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
  console.log(`✅ npm detected: ${npmVersion}`);
} catch (error) {
  console.error('❌ npm is not installed. Please install npm first.');
  process.exit(1);
}

// Function to run command and handle errors
function runCommand(command, directory = '.') {
  try {
    console.log(`📦 Running: ${command} in ${directory}`);
    execSync(command, { 
      cwd: path.join(__dirname, directory),
      stdio: 'inherit' 
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to run: ${command}`);
    console.error(error.message);
    return false;
  }
}

// Create uploads directory for backend
const uploadsDir = path.join(__dirname, 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Created uploads directory');
}

console.log('\n📦 Installing backend dependencies...');
if (!runCommand('npm install', 'backend')) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

console.log('\n📦 Installing frontend dependencies...');
if (!runCommand('npm install', 'frontend')) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

console.log('\n🧪 Testing the ML analyzer...');
if (!runCommand('node testAnalyzer.js', 'backend')) {
  console.error('❌ ML analyzer test failed');
  process.exit(1);
}

console.log('\n✅ Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Set up your MySQL database:');
console.log('   - Create database: CREATE DATABASE app_db;');
console.log('   - Run schema: source backend/database_schema.sql;');
console.log('   - Update database credentials in backend/server.js');
console.log('\n2. Start the backend server:');
console.log('   cd backend && node server.js');
console.log('\n3. Start the frontend (in a new terminal):');
console.log('   cd frontend && npm start');
console.log('\n4. Open http://localhost:3000 in your browser');
console.log('\n🎉 Happy analyzing!');

// Create a quick start script
const quickStartScript = `#!/bin/bash
echo "🚀 Starting ATS Resume Analyzer..."

# Start backend in background
echo "📡 Starting backend server..."
cd backend && node server.js &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🌐 Starting frontend..."
cd ../frontend && npm start &
FRONTEND_PID=$!

echo "✅ Both servers started!"
echo "📡 Backend: http://localhost:5000"
echo "🌐 Frontend: http://localhost:3000"
echo ""
echo "To stop servers:"
echo "kill $BACKEND_PID $FRONTEND_PID"

# Keep script running
wait
`;

fs.writeFileSync(path.join(__dirname, 'start.sh'), quickStartScript);
console.log('\n📝 Created start.sh script for quick startup');

// Create Windows batch file
const windowsScript = `@echo off
echo 🚀 Starting ATS Resume Analyzer...

echo 📡 Starting backend server...
cd backend
start "Backend Server" cmd /k "node server.js"

echo 🌐 Starting frontend...
cd ../frontend
start "Frontend Server" cmd /k "npm start"

echo ✅ Both servers started!
echo 📡 Backend: http://localhost:5000
echo 🌐 Frontend: http://localhost:3000
pause
`;

fs.writeFileSync(path.join(__dirname, 'start.bat'), windowsScript);
console.log('📝 Created start.bat script for Windows');

console.log('\n🔧 Setup complete! Use start.sh (Linux/Mac) or start.bat (Windows) for quick startup.');