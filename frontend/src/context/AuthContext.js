import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const AuthContext = createContext({
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  tempLogin: () => {} // Temporary login for testing
});

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const flag = localStorage.getItem('auth') === '1';
    setIsAuthenticated(flag);
  }, []);

  const login = useCallback(() => {
    localStorage.setItem('auth', '1');
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth');
    setIsAuthenticated(false);
  }, []);

  // Temporary login for testing - remove this in production
  const tempLogin = useCallback(() => {
    localStorage.setItem('auth', '1');
    setIsAuthenticated(true);
  }, []);

  const value = useMemo(() => ({ 
    isAuthenticated, 
    login, 
    logout, 
    tempLogin 
  }), [isAuthenticated, login, logout, tempLogin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function ProtectedRoute({ isAllowed, children }) {
  if (!isAllowed) {
    return null;
  }
  return children;
}

