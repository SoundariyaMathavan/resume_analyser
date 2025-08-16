import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Form.css';

function UploadPage() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Please select a PDF, DOC, DOCX, or TXT file');
        return;
      }
      
      // Validate file size (5MB max)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }
    
    setUploading(true);
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobDescription', jobDescription);
      
      const response = await axios.post('http://localhost:5000/api/analyze-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Store analysis result in localStorage for the reports page
      localStorage.setItem('lastAnalysis', JSON.stringify({
        ...response.data.analysis,
        timestamp: new Date().toISOString(),
        filename: file.name
      }));
      
      // Navigate to reports page
      navigate('/reports');
      
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Free limit reached. Please upgrade to continue.');
      } else {
        setError(err.response?.data?.error || 'Upload failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-box" style={{ border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.02)' }}>
        <h2 className="text-gradient">Resume Upload</h2>
        <p style={{ marginBottom: '20px', color: 'var(--muted)', textAlign: 'center' }}>
          Upload your resume for ATS compatibility analysis
        </p>
        
        <div className="upload-section">
          <input 
            type="file" 
            accept=".pdf,.doc,.docx,.txt" 
            onChange={handleFileChange}
            style={{ marginBottom: '15px' }}
          />
          
          {file && (
            <div style={{ marginBottom: '15px', padding: '10px', background: 'rgba(6,182,212,0.1)', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
              <strong>Selected file:</strong> {file.name}
              <br />
              <small>Size: {(file.size / 1024 / 1024).toFixed(2)} MB</small>
            </div>
          )}
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text)', fontWeight: '500' }}>
              Job Description (Optional)
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here for better keyword matching..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid var(--card-border)',
                borderRadius: '8px',
                background: 'var(--card)',
                color: 'var(--text)',
                resize: 'vertical'
              }}
            />
          </div>
          
          {error && (
            <div style={{ 
              marginBottom: '15px', 
              padding: '12px', 
              background: 'rgba(239,68,68,0.1)', 
              borderRadius: '8px', 
              border: '1px solid #ef4444',
              color: '#ef4444'
            }}>
              {error}
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button 
              onClick={handleUpload}
              disabled={!file || uploading}
              className="btn-primary"
              style={{ opacity: !file || uploading ? 0.6 : 1 }}
            >
              {uploading ? 'Processing...' : 'Analyze Resume'}
            </button>
            
            <button onClick={() => navigate('/analyzer')} className="btn-ghost">Go to Analyzer</button>
          </div>
        </div>
        
        <div style={{ marginTop: '20px', fontSize: '14px', color: 'var(--muted)' }}>
          <p><strong>Supported formats:</strong> PDF, DOC, DOCX, TXT</p>
          <p><strong>Maximum file size:</strong> 5MB</p>
          <p><strong>What you'll get:</strong></p>
          <ul style={{ textAlign: 'left', paddingLeft: '20px' }}>
            <li>ATS compatibility score</li>
            <li>Keyword analysis</li>
            <li>Section completeness check</li>
            <li>Improvement suggestions</li>
            <li>Readability analysis</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default UploadPage;