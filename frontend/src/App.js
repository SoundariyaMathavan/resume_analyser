import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SignupForm from './components/SignupForm';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import UploadPage from './components/UploadPage';
import AnalyzerPage from './components/AnalyzerPage';
import HomePage from './components/HomePage';
import PricingPage from './components/PricingPage';
import ReportsPage from './components/ReportsPage';
import SettingsPage from './components/SettingsPage';
import About from './components/About';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

function Protected({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  return isAuthenticated ? children : <HomePage />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/upload" element={<Protected><UploadPage /></Protected>} />
          <Route path="/analyzer" element={<Protected><AnalyzerPage /></Protected>} />
          <Route path="/reports" element={<Protected><ReportsPage /></Protected>} />
          <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
        </Routes>
        <Footer />
      </Router>
    </AuthProvider>
  );
}

export default App;