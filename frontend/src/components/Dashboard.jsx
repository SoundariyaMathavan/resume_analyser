import React from 'react';
import './Dashboard.css';
import { Link } from 'react-router-dom';

function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">Welcome to Your Dashboard</div>
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Upload Resume</h3>
          <p>Submit your resume for AI-powered analysis.</p>
          <Link to="/upload">
            <button type="button" className="btn-primary">Upload</button>
          </Link>
        </div>
        <div className="dashboard-card">
          <h3>View Reports</h3>
          <p>Check insights and suggestions for improvement.</p>
          <Link to="/reports">
            <button type="button" className="btn-primary">View</button>
          </Link>
        </div>
        <div className="dashboard-card">
          <h3>Settings</h3>
          <p>Manage your account and preferences.</p>
          <Link to="/settings">
            <button type="button" className="btn-primary">Edit</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;