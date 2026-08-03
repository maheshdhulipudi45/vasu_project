/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Validate session on app load
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authAPI.getMe();
        if (res.data.success) {
          setUser(res.data.user);
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Session validation failed:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  // Login handler
  const login = async (role, credentials) => {
    setLoading(true);
    try {
      let res;
      if (role === 'student') {
        res = await authAPI.studentLogin(credentials);
      } else if (role === 'admin') {
        res = await authAPI.adminLogin(credentials);
      } else if (role === 'principal') {
        res = await authAPI.principalLogin(credentials);
      }

      if (res?.data?.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('token', token);
        setUser(userData);
        toast.success(`Welcome back, ${userData.name}!`);
        return userData;
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const registerStudent = async (studentData) => {
    try {
      const res = await authAPI.studentRegister(studentData);
      if (res.data.success) {
        toast.success(res.data.message);
        return true;
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      toast.error(message);
      if (err.response?.data?.errors) {
        // Log details if express-validator returned errors array
        err.response.data.errors.forEach(e => {
          toast.error(`${e.field}: ${e.message}`, { duration: 4000 });
        });
      }
      throw err;
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully.');
  };

  const value = {
    user,
    loading,
    login,
    registerStudent,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
