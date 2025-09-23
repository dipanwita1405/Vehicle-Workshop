
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkExistingSession();
  }, []);

  const checkExistingSession = async () => {
    try {
      const sessionData = localStorage.getItem('erpnext_session');
      console.log('Checking existing session:', sessionData);
      
      if (sessionData) {
        const session = JSON.parse(sessionData);
        console.log('Parsed session data:', session);
        console.log('Session ID in storage:', session.sessionId);
        
        const loginTime = new Date(session.loginTime);
        const now = new Date();
        const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60);

        if (hoursDiff < 24) {
          console.log('Restored active session for user:', session.user);
          console.log('Session ID being restored:', session.sessionId);
          setUser(session);
        } else {
          // Session expired, remove it
          console.log('Session expired, removing from storage');
          localStorage.removeItem('erpnext_session');
        }
      } else {
        console.log('No existing session found');
      }
    } catch (err) {
      console.error('Session check error:', err);
      localStorage.removeItem('erpnext_session');
    } finally {
      setIsLoading(false);
    }
  };

  const login = (sessionData) => {
    console.log('Login called with session data:', sessionData);
    console.log('Session ID in login:', sessionData.sessionId);
    setUser(sessionData);
  };

  const logout = () => {
    console.log('Logging out user');
    localStorage.removeItem('erpnext_session');
    setUser(null);
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
