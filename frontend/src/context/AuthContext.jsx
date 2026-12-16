import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ct_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ct_user');
    return raw ? JSON.parse(raw) : null;
  });

  const saveSession = (authResponse) => {
    localStorage.setItem('ct_token', authResponse.token);
    localStorage.setItem('ct_user', JSON.stringify(authResponse.user));
    setToken(authResponse.token);
    setUser(authResponse.user);
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    saveSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    saveSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('ct_token');
    localStorage.removeItem('ct_user');
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('ct-unauthorized', onUnauthorized);
    return () => window.removeEventListener('ct-unauthorized', onUnauthorized);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: Boolean(token && user), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
