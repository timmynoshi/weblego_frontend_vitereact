import React, { createContext, useContext, useState } from 'react';
import authService from '@/services/authService';
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const navigate = useNavigate();

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    // authService already saves to localStorage, now we update the state
    setUser(data.userProfile);
    setToken(data.token);
    return data;
  };

  const logout = () => {
    authService.logout(); // Clears localStorage
    setUser(null);
    setToken(null);
    toast.info("Bạn đã đăng xuất.");
    navigate('/');
  };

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
