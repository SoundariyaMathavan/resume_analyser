import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Footer from './Footer';
import './Home.css';

function Home() {
  const { tempLogin, isAuthenticated } = useContext(AuthContext);

  return (
    <>
      <div className="home-container">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="text-gradient">AI-Powered</span> Resume Analysis
            </h1>
            <p className="hero-subtitle">
              Get professional insights to optimize your resume for ATS systems. 
              Stand out from the crowd with data-driven recommendations.
            </p>
            <div className="hero-buttons">
              <Link to={isAuthenticated ? "/analyzer" : "/signup"} className="btn btn-primary">
                {isAuthenticated ? "Start Free Analysis" : "Sign Up to Start"}
              </Link>
              <Link to="/pricing" className="btn btn-ghost">View Plans</Link>
              {!isAuthenticated && (
                <button onClick={tempLogin} className="btn btn-secondary" style={{ background: '#10b981', color: 'white' }}>
                  🔓 Quick Test Login
                </button>
              )}
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">95%</span>
                <span className="stat-label">ATS Success Rate</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Resumes Analyzed</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">24/7</span>
                <span className="stat-label">AI Analysis</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card">
              <div className="card-header">
                <div className="card-dots">
                  <span></span><span></span><span></span>
                </div>
              </div>
              <div className="card-content">
                <div className="score-circle">
                  <span className="score">92</span>
                  <span className="score-label">ATS Score</span>
                </div>
                <div className="card-stats">
                  <div className="stat">
                    <span className="stat-value">8.5</span>
                    <span className="stat-desc">Keywords</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">95%</span>
                    <span className="stat-desc">Match</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="features-section">
          <div className="container">
            <h2 className="section-title">Why Choose ResumePro?</h2>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🤖</div>
                <h3>AI-Powered Analysis</h3>
                <p>Advanced NLP algorithms analyze your resume content and provide intelligent recommendations for improvement.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>ATS Optimization</h3>
                <p>Ensure your resume passes through Applicant Tracking Systems with our specialized compatibility checks.</p>
              </div>
              <div className="feature-card">
                <div className="feature-card">
                  <div className="feature-icon">📊</div>
                  <h3>Detailed Insights</h3>
                  <p>Get comprehensive scoring across multiple dimensions: keywords, formatting, sections, and readability.</p>
                </div>
              </div>
              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h3>Instant Results</h3>
                <p>Receive detailed analysis and recommendations in seconds, not hours or days.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="cta-section">
          <div className="container">
            <div className="cta-content">
              <h2>Ready to Optimize Your Resume?</h2>
              <p>Join thousands of job seekers who have improved their ATS scores and landed more interviews.</p>
              <div className="cta-buttons">
                <Link to={isAuthenticated ? "/analyzer" : "/signup"} className="btn btn-primary">
                  {isAuthenticated ? "Start Free Analysis" : "Sign Up to Start"}
                </Link>
                <Link to="/pricing" className="btn btn-ghost">View All Plans</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;