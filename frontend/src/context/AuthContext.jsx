/* eslint-disable no-unused-vars */
import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    // TODO: Call authService.login, store access token and user state
  };

  const register = async (payload) => {
    // TODO: Call authService.register, store access token and user state
  };

  const logout = async () => {
    // TODO: Call authService.logout and clear auth state / refresh session
  };

  const refreshSession = async () => {
    // TODO: Call authService.refresh using the backend refresh-token flow
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, loading, login, register, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}