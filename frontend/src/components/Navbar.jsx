import { Link, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import './Navbar.css';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, logout } = useContext(AuthContext);

  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">ResumePro</Link>
      </div>
      <button
        className={`navbar-toggle ${isOpen ? 'open' : ''}`}
        aria-label="Toggle menu"
        onClick={() => setIsOpen((v) => !v)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
      <ul className={`navbar-links ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)}>
        <li><Link className={isActive('/')} to="/">Home</Link></li>
        <li><Link className={isActive('/about')} to="/about">About</Link></li>
        <li><Link className={isActive('/pricing')} to="/pricing">Pricing</Link></li>
        {isAuthenticated && (
          <>
            <li><Link className={isActive('/analyzer')} to="/analyzer">Analyzer</Link></li>
            <li><Link className={isActive('/upload')} to="/upload">Upload</Link></li>
            <li><Link className={isActive('/reports')} to="/reports">Reports</Link></li>
            <li><Link className={isActive('/settings')} to="/settings">Settings</Link></li>
            <li><Link className={isActive('/dashboard')} to="/dashboard">Dashboard</Link></li>
            <li><button className="btn-ghost" onClick={logout}>Logout</button></li>
          </>
        )}
        {!isAuthenticated && (
          <>
            <li><Link className={isActive('/signup')} to="/signup">Signup</Link></li>
            <li><Link className={isActive('/login')} to="/login">Login</Link></li>
          </>
        )}
        <li className="navbar-cta"><Link className="btn-primary" to={isAuthenticated ? '/analyzer' : '/signup'}>{isAuthenticated ? 'Analyze' : 'Try Free'}</Link></li>
      </ul>
    </nav>
  );
}

export default Navbar;