import React, { createContext, useState, useEffect } from 'react';
import { login as loginApi, register as registerApi, getProfile as getProfileApi } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      if (saved && saved !== 'undefined') {
        return JSON.parse(saved);
      }
      return null;
    } catch (e) {
      console.warn('[AuthContext] Resetting corrupted local user state:', e);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await getProfileApi();
          if (res.success && res.data) {
            const userData = { ...res.data, token };
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          }
        } catch (err) {
          console.error('[AuthContext] Profile verification error:', err.message);
          // Strictly clear session ONLY if server returns 401 Unauthorized
          if (err.message?.includes('401') || err.message?.includes('Not authorized') || err.message?.includes('User account not found')) {
            logout();
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const loginUser = async (email, password, role) => {
    const res = await loginApi(email, password, role);
    if (res.success && res.data) {
      const userData = res.data;
      
      // Diagnostics logging (No sensitive secrets printed)
      console.log('LOGIN DEBUG:', {
        httpStatus: 200,
        hasToken: !!userData.token,
        hasUserId: !!userData._id,
        userRole: userData.role,
        tokenKey: 'token',
        tokenStored: !!userData.token,
        localStorageKeys: Object.keys(localStorage),
        authContextUserExists: true,
        pathname: window.location.pathname,
      });

      setUser(userData);
      if (userData.token) {
        localStorage.setItem('token', userData.token);
      }
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    }
    throw new Error(res.message || 'Login failed');
  };

  const registerUser = async (userDataInput) => {
    const res = await registerApi(userDataInput);
    if (res.success && res.data) {
      const userData = res.data;
      setUser(userData);
      if (userData.token) {
        localStorage.setItem('token', userData.token);
      }
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUserState = (updatedUser) => {
    const token = localStorage.getItem('token');
    const fullUser = { ...updatedUser, token: updatedUser.token || token };
    setUser(fullUser);
    localStorage.setItem('user', JSON.stringify(fullUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, registerUser, logout, updateUserState }}>
      {children}
    </AuthContext.Provider>
  );
};
