import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { API_BASE } from '../config';
// Removed unused Recharts imports to satisfy ESLint
import './AnalyzerPage.css';

const AnalyzerPage = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [analysisMode, setAnalysisMode] = useState('file'); // 'file' or 'text'

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setAnalysis(null);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await axios.post(`${API_BASE}/api/analyze-resume`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  }, [jobDescription]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const analyzeText = async () => {
    if (!resumeText.trim()) {
      setError('Please enter resume text');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const response = await axios.post(`${API_BASE}/api/analyze-text`, {
        resumeText,
        jobDescription
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume text');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#F44336';
  };

  const ScoreCard = ({ title, score, maxScore = 100 }) => (
    <div className="score-card">
      <h3>{title}</h3>
      <div className="score-circle" style={{ borderColor: getScoreColor(score) }}>
        <span className="score-number">{score}</span>
        <span className="score-max">/{maxScore}</span>
      </div>
    </div>
  );

  const KeywordsList = ({ keywords, title, color }) => (
    <div className="keywords-section">
      <h4>{title} ({keywords.length})</h4>
      <div className="keywords-list">
        {keywords.map((keyword, index) => (
          <span key={index} className="keyword-tag" style={{ backgroundColor: color }}>
            {keyword}
          </span>
        ))}
      </div>
    </div>
  );

  const SuggestionsList = ({ suggestions, title, type }) => (
    <div className={`suggestions-section ${type}`}>
      <h4>{title}</h4>
      <ul>
        {suggestions.map((suggestion, index) => (
          <li key={index}>{suggestion}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="analyzer-page">
      <div className="analyzer-header">
        <h1>ATS Resume Analyzer</h1>
        <p>Upload your resume or paste text to get detailed ATS compatibility analysis</p>
      </div>

      <div className="analyzer-controls">
        <div className="mode-selector">
          <button 
            className={analysisMode === 'file' ? 'active' : ''}
            onClick={() => setAnalysisMode('file')}
          >
            Upload File
          </button>
          <button 
            className={analysisMode === 'text' ? 'active' : ''}
            onClick={() => setAnalysisMode('text')}
          >
            Paste Text
          </button>
        </div>

        <div className="job-description-section">
          <label htmlFor="jobDescription">Job Description (Optional)</label>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here to get better keyword matching analysis..."
            rows={4}
          />
        </div>

        {analysisMode === 'file' ? (
          <div className="upload-section">
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              {isDragActive ? (
                <p>Drop your resume here...</p>
              ) : (
                <div className="dropzone-content">
                  <div className="upload-icon">📄</div>
                  <p>Drag & drop your resume here, or click to select</p>
                  <p className="file-types">Supports PDF, DOC, DOCX, TXT (max 5MB)</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-input-section">
            <label htmlFor="resumeText">Resume Text</label>
            <textarea
              id="resumeText"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              rows={10}
            />
            <button 
              onClick={analyzeText} 
              disabled={loading || !resumeText.trim()}
              className="analyze-button"
            >
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p>Analyzing your resume...</p>
        </div>
      )}

      {error && (
        <div className="error-section">
          <p>{error}</p>
          {error && error.includes('Free limit') && (
            <p><a href="/pricing" style={{ color: '#2c3e50', textDecoration: 'underline' }}>Upgrade to continue</a></p>
          )}
        </div>
      )}

      {analysis && (
        <div className="analysis-results">
          <div className="results-header">
            <h2>Analysis Results</h2>
            <div className="overall-score">
              <ScoreCard title="Overall Score" score={analysis.overallScore} />
            </div>
          </div>

          <div className="score-breakdown">
            <ScoreCard title="Sections" score={analysis.sections.score} />
            <ScoreCard title="ATS Compatibility" score={analysis.atsCompatibility.score} />
            <ScoreCard title="Keywords" score={analysis.keywordMatch.score} />
            <ScoreCard title="Readability" score={analysis.readability.score} />
            {analysis.nlp?.matchScore !== undefined && (
              <ScoreCard title="NLP Match" score={analysis.nlp.matchScore} />
            )}
          </div>

          <div className="detailed-analysis">
            <div className="analysis-section">
              <h3>Section Analysis</h3>
              <div className="section-checklist">
                <div className={`checklist-item ${analysis.sections.hasContact ? 'complete' : 'incomplete'}`}>
                  <span className="checkmark">{analysis.sections.hasContact ? '✓' : '✗'}</span>
                  Contact Information
                </div>
                <div className={`checklist-item ${analysis.sections.hasExperience ? 'complete' : 'incomplete'}`}>
                  <span className="checkmark">{analysis.sections.hasExperience ? '✓' : '✗'}</span>
                  Work Experience
                </div>
                <div className={`checklist-item ${analysis.sections.hasEducation ? 'complete' : 'incomplete'}`}>
                  <span className="checkmark">{analysis.sections.hasEducation ? '✓' : '✗'}</span>
                  Education
                </div>
                <div className={`checklist-item ${analysis.sections.hasSkills ? 'complete' : 'incomplete'}`}>
                  <span className="checkmark">{analysis.sections.hasSkills ? '✓' : '✗'}</span>
                  Skills Section
                </div>
                <div className={`checklist-item ${analysis.sections.hasSummary ? 'complete' : 'incomplete'}`}>
                  <span className="checkmark">{analysis.sections.hasSummary ? '✓' : '✗'}</span>
                  Summary/Objective
                </div>
              </div>
            </div>

            <div className="analysis-section">
              <h3>Keyword Analysis</h3>
              <div className="keyword-stats">
                <div className="stat">
                  <span className="stat-number">{analysis.keywordMatch.totalCount}</span>
                  <span className="stat-label">Total Keywords</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{analysis.keywordMatch.density}%</span>
                  <span className="stat-label">Keyword Density</span>
                </div>
              </div>
              
              <KeywordsList 
                keywords={analysis.keywordMatch.technical} 
                title="Technical Skills" 
                color="#2196F3" 
              />
              <KeywordsList 
                keywords={analysis.keywordMatch.soft} 
                title="Soft Skills" 
                color="#4CAF50" 
              />
              <KeywordsList 
                keywords={analysis.keywordMatch.action} 
                title="Action Words" 
                color="#FF9800" 
              />
              {analysis.keywordMatch.jobSpecific.length > 0 && (
                <KeywordsList 
                  keywords={analysis.keywordMatch.jobSpecific} 
                  title="Job-Specific Keywords" 
                  color="#9C27B0" 
                />
              )}
            </div>

            <div className="analysis-section">
              <h3>ATS Compatibility</h3>
              <div className="ats-score">
                <div className="score-bar">
                  <div 
                    className="score-fill" 
                    style={{ 
                      width: `${analysis.atsCompatibility.score}%`,
                      backgroundColor: getScoreColor(analysis.atsCompatibility.score)
                    }}
                  ></div>
                </div>
                <span>{analysis.atsCompatibility.score}% Compatible</span>
              </div>
              
              {analysis.atsCompatibility.issues.length > 0 && (
                <div className="ats-issues">
                  <h4>Issues Found:</h4>
                  <ul>
                    {analysis.atsCompatibility.issues.map((issue, index) => (
                      <li key={index} className="issue-item">{issue}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {analysis.atsCompatibility.recommendations.length > 0 && (
                <div className="ats-recommendations">
                  <h4>Recommendations:</h4>
                  <ul>
                    {analysis.atsCompatibility.recommendations.map((rec, index) => (
                      <li key={index} className="recommendation-item">{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="analysis-section">
              <h3>Readability Analysis</h3>
              <div className="readability-stats">
                <div className="stat">
                  <span className="stat-number">{analysis.readability.totalWords}</span>
                  <span className="stat-label">Total Words</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{analysis.readability.totalSentences}</span>
                  <span className="stat-label">Sentences</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{analysis.readability.avgWordsPerSentence}</span>
                  <span className="stat-label">Avg Words/Sentence</span>
                </div>
              </div>
            </div>

            {analysis.grammar && (
              <div className="analysis-section">
                <h3>Grammar & Spelling</h3>
                <div className="ats-score" style={{ marginBottom: 12 }}>
                  <div className="score-bar">
                    <div
                      className="score-fill"
                      style={{ width: `${analysis.grammar.score}%`, backgroundColor: getScoreColor(analysis.grammar.score) }}
                    ></div>
                  </div>
                  <span>{analysis.grammar.score}% Quality</span>
                </div>
                <div className="grammar-issues">
                  {analysis.grammar.issues && analysis.grammar.issues.length > 0 ? (
                    analysis.grammar.issues.slice(0, 10).map((g, i) => (
                      <div key={i} className="grammar-item">
                        <div className="issue-row">
                          <span>{g.message}</span>
                          {g.category && <span className="badge">{g.category}</span>}
                        </div>
                        {g.replacements && g.replacements.length > 0 && (
                          <div className="muted" style={{ marginTop: 6 }}>
                            Suggestion: {g.replacements[0]}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="muted">No issues detected</div>
                  )}
                </div>
              </div>
            )}

            {analysis.nlp && (
              <div className="analysis-section">
                <h3>AI Insights</h3>
                {analysis.nlp.summary && (
                  <p>{analysis.nlp.summary}</p>
                )}
                {analysis.nlp.keyStrengths?.length > 0 && (
                  <SuggestionsList 
                    title="Key Strengths (AI)" 
                    suggestions={analysis.nlp.keyStrengths} 
                    type="strengths" 
                  />
                )}
                {analysis.nlp.gaps?.length > 0 && (
                  <SuggestionsList 
                    title="Gaps (AI)" 
                    suggestions={analysis.nlp.gaps} 
                    type="weaknesses" 
                  />
                )}
                {analysis.nlp.tailoredKeywords?.length > 0 && (
                  <KeywordsList 
                    keywords={analysis.nlp.tailoredKeywords} 
                    title="Tailored Keywords (AI)" 
                    color="#3F51B5" 
                  />
                )}
                {analysis.nlp.bulletImprovements?.length > 0 && (
                  <div className="suggestions-section suggestions">
                    <h4>Bullet Improvements (AI)</h4>
                    <ul>
                      {analysis.nlp.bulletImprovements.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="feedback-sections">
            {analysis.strengths.length > 0 && (
              <SuggestionsList 
                suggestions={analysis.strengths} 
                title="Strengths" 
                type="strengths" 
              />
            )}
            
            {analysis.suggestions.length > 0 && (
              <SuggestionsList 
                suggestions={analysis.suggestions} 
                title="Improvement Suggestions" 
                type="suggestions" 
              />
            )}
            
            {analysis.weaknesses.length > 0 && (
              <SuggestionsList 
                suggestions={analysis.weaknesses} 
                title="Areas for Improvement" 
                type="weaknesses" 
              />
            )}
          </div>

          {analysis.fileInfo && (
            <div className="file-info">
              <h3>File Information</h3>
              <div className="file-stats">
                {analysis.fileInfo.originalName && (
                  <div className="stat">
                    <span className="stat-label">File:</span>
                    <span className="stat-value">{analysis.fileInfo.originalName}</span>
                  </div>
                )}
                <div className="stat">
                  <span className="stat-label">Type:</span>
                  <span className="stat-value">{analysis.fileInfo.type}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Words:</span>
                  <span className="stat-value">{analysis.fileInfo.wordCount}</span>
                </div>
                {analysis.fileInfo.pages && (
                  <div className="stat">
                    <span className="stat-label">Pages:</span>
                    <span className="stat-value">{analysis.fileInfo.pages}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyzerPage;