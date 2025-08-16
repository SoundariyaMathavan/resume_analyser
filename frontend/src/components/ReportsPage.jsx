import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './ReportsPage.css';

const ReportsPage = () => {
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load current analysis from localStorage
      const lastAnalysis = localStorage.getItem('lastAnalysis');
      if (lastAnalysis) {
        setCurrentAnalysis(JSON.parse(lastAnalysis));
      }
      
      // Load analysis history from backend
      try {
        const response = await axios.get('http://localhost:5000/api/analysis-history');
        if (response.data.success) {
          setAnalysisHistory(response.data.history);
        }
      } catch (err) {
        console.log('No analysis history available');
      }
      
    } catch (err) {
      setError('Failed to load analysis data');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getImprovementTrend = (current, previous) => {
    if (!previous) return 'new';
    const diff = current - previous;
    if (diff > 5) return 'improved';
    if (diff < -5) return 'declined';
    return 'stable';
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improved': return '📈';
      case 'declined': return '📉';
      case 'stable': return '➡️';
      default: return '🆕';
    }
  };

  if (loading) {
    return (
      <div className="reports-container">
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p>Loading your analysis reports...</p>
        </div>
      </div>
    );
  }

  if (!currentAnalysis) {
    return (
      <div className="reports-container">
        <div className="no-analysis">
          <h2>No Analysis Available</h2>
          <p>Upload a resume to get started with AI-powered analysis.</p>
          <Link to="/upload" className="btn-primary">Upload Resume</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>AI Analysis Reports</h1>
        <p>Comprehensive insights to improve your resume and track progress</p>
      </div>

      {/* Current Analysis Summary */}
      <div className="current-analysis-section">
        <h2>Latest Analysis - {currentAnalysis.filename}</h2>
        <div className="analysis-summary">
          <div className="overall-score-card">
            <div className="score-circle" style={{ borderColor: getScoreColor(currentAnalysis.overallScore) }}>
              <span className="score-number">{currentAnalysis.overallScore}</span>
              <span className="score-max">/100</span>
            </div>
            <h3>Overall Score</h3>
            <p>ATS Compatibility Rating</p>
          </div>
          
          <div className="score-breakdown">
            <div className="score-item">
              <span className="score-label">Sections</span>
              <span className="score-value" style={{ color: getScoreColor(currentAnalysis.sections.score) }}>
                {currentAnalysis.sections.score}/100
              </span>
            </div>
            <div className="score-item">
              <span className="score-label">ATS Compatibility</span>
              <span className="score-value" style={{ color: getScoreColor(currentAnalysis.atsCompatibility.score) }}>
                {currentAnalysis.atsCompatibility.score}/100
              </span>
            </div>
            <div className="score-item">
              <span className="score-label">Keywords</span>
              <span className="score-value" style={{ color: getScoreColor(currentAnalysis.keywordMatch.score) }}>
                {currentAnalysis.keywordMatch.score}/100
              </span>
            </div>
            <div className="score-item">
              <span className="score-label">Readability</span>
              <span className="score-value" style={{ color: getScoreColor(currentAnalysis.readability.score) }}>
                {currentAnalysis.readability.score}/100
              </span>
            </div>
            {currentAnalysis.grammar && (
              <div className="score-item">
                <span className="score-label">Grammar</span>
                <span className="score-value" style={{ color: getScoreColor(currentAnalysis.grammar.score) }}>
                  {currentAnalysis.grammar.score}/100
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {currentAnalysis.nlp && (
        <div className="ai-insights-section">
          <h2>🤖 AI-Powered Insights</h2>
          <div className="insights-grid">
            {currentAnalysis.nlp.summary && (
              <div className="insight-card">
                <h3>Executive Summary</h3>
                <p>{currentAnalysis.nlp.summary}</p>
              </div>
            )}
            
            {currentAnalysis.nlp.keyStrengths?.length > 0 && (
              <div className="insight-card">
                <h3>Key Strengths</h3>
                <ul>
                  {currentAnalysis.nlp.keyStrengths.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {currentAnalysis.nlp.gaps?.length > 0 && (
              <div className="insight-card">
                <h3>Identified Gaps</h3>
                <ul>
                  {currentAnalysis.nlp.gaps.map((gap, index) => (
                    <li key={index}>{gap}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {currentAnalysis.nlp.bulletImprovements?.length > 0 && (
              <div className="insight-card">
                <h3>Bullet Point Improvements</h3>
                <ul>
                  {currentAnalysis.nlp.bulletImprovements.map((improvement, index) => (
                    <li key={index}>{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed Analysis */}
      <div className="detailed-analysis-section">
        <h2>Detailed Analysis</h2>
        <div className="analysis-grid">
          <div className="analysis-card">
            <h3>Section Analysis</h3>
            <div className="section-checklist">
              <div className={`checklist-item ${currentAnalysis.sections.hasContact ? 'complete' : 'incomplete'}`}>
                <span className="checkmark">{currentAnalysis.sections.hasContact ? '✓' : '✗'}</span>
                Contact Information
              </div>
              <div className={`checklist-item ${currentAnalysis.sections.hasExperience ? 'complete' : 'incomplete'}`}>
                <span className="checkmark">{currentAnalysis.sections.hasExperience ? '✓' : '✗'}</span>
                Work Experience
              </div>
              <div className={`checklist-item ${currentAnalysis.sections.hasEducation ? 'complete' : 'incomplete'}`}>
                <span className="checkmark">{currentAnalysis.sections.hasEducation ? '✓' : '✗'}</span>
                Education
              </div>
              <div className={`checklist-item ${currentAnalysis.sections.hasSkills ? 'complete' : 'incomplete'}`}>
                <span className="checkmark">{currentAnalysis.sections.hasSkills ? '✓' : '✗'}</span>
                Skills Section
              </div>
              <div className={`checklist-item ${currentAnalysis.sections.hasSummary ? 'complete' : 'incomplete'}`}>
                <span className="checkmark">{currentAnalysis.sections.hasSummary ? '✓' : '✗'}</span>
                Summary/Objective
              </div>
            </div>
          </div>

          <div className="analysis-card">
            <h3>Keyword Analysis</h3>
            <div className="keyword-stats">
              <div className="stat">
                <span className="stat-number">{currentAnalysis.keywordMatch.totalCount}</span>
                <span className="stat-label">Total Keywords</span>
              </div>
              <div className="stat">
                <span className="stat-number">{currentAnalysis.keywordMatch.density}%</span>
                <span className="stat-label">Keyword Density</span>
              </div>
            </div>
            
            <div className="keywords-breakdown">
              <h4>Technical Skills ({currentAnalysis.keywordMatch.technical.length})</h4>
              <div className="keyword-tags">
                {currentAnalysis.keywordMatch.technical.slice(0, 8).map((keyword, index) => (
                  <span key={index} className="keyword-tag technical">{keyword}</span>
                ))}
              </div>
              
              <h4>Soft Skills ({currentAnalysis.keywordMatch.soft.length})</h4>
              <div className="keyword-tags">
                {currentAnalysis.keywordMatch.soft.slice(0, 6).map((keyword, index) => (
                  <span key={index} className="keyword-tag soft">{keyword}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="analysis-card">
            <h3>ATS Compatibility</h3>
            <div className="ats-score">
              <div className="score-bar">
                <div 
                  className="score-fill" 
                  style={{ 
                    width: `${currentAnalysis.atsCompatibility.score}%`,
                    backgroundColor: getScoreColor(currentAnalysis.atsCompatibility.score)
                  }}
                ></div>
              </div>
              <span>{currentAnalysis.atsCompatibility.score}% Compatible</span>
            </div>
            
            {currentAnalysis.atsCompatibility.issues.length > 0 && (
              <div className="ats-issues">
                <h4>Issues Found:</h4>
                <ul>
                  {currentAnalysis.atsCompatibility.issues.map((issue, index) => (
                    <li key={index} className="issue-item">{issue}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="analysis-card">
            <h3>Readability & Grammar</h3>
            <div className="readability-stats">
              <div className="stat">
                <span className="stat-number">{currentAnalysis.readability.totalWords}</span>
                <span className="stat-label">Total Words</span>
              </div>
              <div className="stat">
                <span className="stat-number">{currentAnalysis.readability.avgWordsPerSentence}</span>
                <span className="stat-label">Avg Words/Sentence</span>
              </div>
            </div>
            
            {currentAnalysis.grammar && currentAnalysis.grammar.issues.length > 0 && (
              <div className="grammar-issues">
                <h4>Grammar Issues:</h4>
                <ul>
                  {currentAnalysis.grammar.issues.slice(0, 3).map((issue, index) => (
                    <li key={index} className="issue-item">{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Improvement Suggestions */}
      <div className="suggestions-section">
        <h2>Actionable Improvements</h2>
        <div className="suggestions-grid">
          {currentAnalysis.suggestions.length > 0 && (
            <div className="suggestion-card">
              <h3>📝 General Improvements</h3>
              <ul>
                {currentAnalysis.suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          )}
          
          {currentAnalysis.strengths.length > 0 && (
            <div className="suggestion-card strengths">
              <h3>💪 Your Strengths</h3>
              <ul>
                {currentAnalysis.strengths.map((strength, index) => (
                  <li key={index}>{strength}</li>
                ))}
              </ul>
            </div>
          )}
          
          {currentAnalysis.weaknesses.length > 0 && (
            <div className="suggestion-card weaknesses">
              <h3>⚠️ Areas for Improvement</h3>
              <ul>
                {currentAnalysis.weaknesses.map((weakness, index) => (
                  <li key={index}>{weakness}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Progress Tracking */}
      {analysisHistory.length > 0 && (
        <div className="progress-tracking-section">
          <h2>Progress Tracking</h2>
          <div className="progress-chart">
            <div className="chart-header">
              <span>Analysis Date</span>
              <span>Score</span>
              <span>Trend</span>
            </div>
            {analysisHistory.slice(0, 5).map((analysis, index) => {
              const trend = getImprovementTrend(
                analysis.score, 
                index < analysisHistory.length - 1 ? analysisHistory[index + 1].score : null
              );
              return (
                <div key={analysis.id} className="progress-row">
                  <span>{new Date(analysis.created_at).toLocaleDateString()}</span>
                  <span className="score" style={{ color: getScoreColor(analysis.score) }}>
                    {analysis.score}/100
                  </span>
                  <span className="trend">
                    {getTrendIcon(trend)} {trend}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        <Link to="/upload" className="btn-primary">Analyze Another Resume</Link>
        <Link to="/pricing" className="btn-ghost">Upgrade for More Insights</Link>
      </div>
    </div>
  );
};

export default ReportsPage;
