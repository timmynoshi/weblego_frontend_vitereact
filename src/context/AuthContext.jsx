import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '@/services/authService';
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

const isTokenExpired = (token) => {
  try {
    const decoded = jwtDecode(token);
    if (!decoded?.exp) {
      return false;
    }
    return decoded.exp * 1000 <= Date.now();
  } catch (error) {
    console.error("Failed to decode JWT token", error);
    return true;
  }
};

const getInitialToken = () => {
  const storedToken = localStorage.getItem('token');
  if (!storedToken) {
    return null;
  }

  if (isTokenExpired(storedToken)) {
    authService.logout();
    return null;
  }

  return storedToken;
};

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(getInitialToken);
  const [user, setUser] = useState(() => (getInitialToken() ? authService.getCurrentUser() : null));

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    // authService already saves to localStorage, now we update the state
    setUser(data.userProfile);
    setToken(data.token);
    return data;
  };

  const logout = useCallback((reason) => {
    let message = reason;

    if (reason && typeof reason === 'object') {
      if (typeof reason.preventDefault === 'function') {
        reason.preventDefault();
      }
      message = undefined;
    }

    const normalizedMessage = typeof message === 'string' ? message : "Bạn đã đăng xuất.";

    authService.logout(); // Clears localStorage
    setUser(null);
    setToken(null);
    if (normalizedMessage) {
      toast.info(normalizedMessage);
    }
    navigate('/');
  }, [navigate]);

  useEffect(() => {
    if (!token) {
      return;
    }

    let timeoutId;
    try {
      const decoded = jwtDecode(token);
      if (!decoded?.exp) {
        return;
      }

      const expirationTime = decoded.exp * 1000;
      const remainingTime = expirationTime - Date.now();

      if (remainingTime <= 0) {
        logout("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        return;
      }

      timeoutId = setTimeout(() => {
        logout("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }, remainingTime);
    } catch (error) {
      console.error("Failed to schedule logout due to invalid token", error);
      logout("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [token, logout]);

  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useContext(AuthContext);
};
