import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axiosInstance';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Start loading as true for verification

  useEffect(() => {
    const verifySession = async () => {
      const saved = localStorage.getItem('sno_current_user');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Set authorization header explicitly for this check
          await api.get('/auth/profile', {
            headers: { Authorization: `Bearer ${parsed.token}` }
          });
          setUser(parsed);
        } catch (err) {
          console.error("Session invalid or expired", err);
          setUser(null);
          localStorage.removeItem('sno_current_user');
        }
      }
      setLoading(false);
    };
    verifySession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const userData = {
        token: res.data.token,
        ...res.data.user
      };
      setUser(userData);
      localStorage.setItem('sno_current_user', JSON.stringify(userData));
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.response?.data?.message || 'Login failed. Please check credentials.' };
    }
  };

  const register = async (name, email, password, semester, department) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password, semester, department });
      const userData = {
        token: res.data.token,
        ...res.data.user
      };
      setUser(userData);
      localStorage.setItem('sno_current_user', JSON.stringify(userData));
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.response?.data?.message || 'Registration failed.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sno_current_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
