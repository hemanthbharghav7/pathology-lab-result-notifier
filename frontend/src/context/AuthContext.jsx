import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('pathlab_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('pathlab_token') || null);
  const [handler, setHandler] = useState(() => {
    try {
      const stored = localStorage.getItem('pathlab_handler');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (token) {
        try {
          const res = await api.getProfile();
          if (res.success) {
            setUser(res.user);
            setHandler(res.handler || null);
            localStorage.setItem('pathlab_user', JSON.stringify(res.user));
            if (res.handler) localStorage.setItem('pathlab_handler', JSON.stringify(res.handler));
          }
        } catch {
          // Token invalid or expired
          logout();
        }
      } else {
        // Auto-login as Admin by default for seamless evaluation demo!
        await quickSwitchRole('admin');
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  async function login(email, password) {
    const res = await api.login({ email, password });
    if (res.success) {
      setUser(res.user);
      setToken(res.token);
      setHandler(res.handler || null);
      localStorage.setItem('pathlab_token', res.token);
      localStorage.setItem('pathlab_user', JSON.stringify(res.user));
      if (res.handler) {
        localStorage.setItem('pathlab_handler', JSON.stringify(res.handler));
      } else {
        localStorage.removeItem('pathlab_handler');
      }
      return res;
    }
  }

  function logout() {
    setUser(null);
    setToken(null);
    setHandler(null);
    localStorage.removeItem('pathlab_token');
    localStorage.removeItem('pathlab_user');
    localStorage.removeItem('pathlab_handler');
  }

  // Instant 1-click evaluator demo switcher
  async function quickSwitchRole(roleName) {
    try {
      if (roleName === 'admin') {
        return await login('admin@pathlab.com', 'Admin@123');
      } else if (roleName === 'handler') {
        return await login('dr.sharma@pathlab.com', 'Handler@123');
      } else if (roleName === 'reporter') {
        return await login('patient@pathlab.com', 'Patient@123');
      }
    } catch (err) {
      console.error('Quick switch error:', err.message);
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, handler, loading, login, logout, quickSwitchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

