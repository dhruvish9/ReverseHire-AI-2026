import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [error, setError] = useState(null);

  // Apply theme to document
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Load authenticated user on startup
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await authService.getMe();
        setUser(response.data.user);
        setProfile(response.data.profile);
      } catch (err) {
        console.error('Failed to restore auth session:', err);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();

    // Listen for unauthorized events
    const handleUnauthorized = () => {
      setUser(null);
      setProfile(null);
    };
    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth-unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password, rememberMe = true) => {
    setError(null);
    try {
      const response = await authService.login({ email, password });
      const { user, profile, tokens } = response.data;
      
      localStorage.setItem('access_token', tokens.access);
      if (rememberMe) {
        localStorage.setItem('refresh_token', tokens.refresh);
      }
      localStorage.setItem('user_role', user.role);
      
      setUser(user);
      setProfile(profile);
      return { success: true, user, profile };
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      return { success: false, error: msg };
    }
  };

  const refreshProfile = async () => {
    try {
      const response = await authService.getMe();
      setUser(response.data.user);
      setProfile(response.data.profile);
      return { success: true, user: response.data.user, profile: response.data.profile };
    } catch (err) {
      console.error('Failed to refresh profile:', err);
      return { success: false };
    }
  };

  const register = async (data) => {
    setError(null);
    try {
      const response = await authService.register(data);
      const { user, profile, tokens } = response.data;
      
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user_role', user.role);
      
      setUser(user);
      setProfile(profile);
      return { success: true, user, profile };
    } catch (err) {
      const errData = err.response?.data;
      let msg = 'Registration failed. Please try again.';
      if (typeof errData === 'object') {
        msg = Object.values(errData).flat().join(' ');
      } else if (typeof errData === 'string') {
        msg = errData;
      }
      setError(msg);
      return { success: false, error: msg };
    }
  };

  const oauthSignIn = async (provider, role = 'candidate') => {
    setError(null);
    try {
      // Simulate OAuth popup & token exchange with backend
      const mockEmail = provider === 'google' ? `dev.${role}@gmail.com` : `octocat.${role}@github.io`;
      const mockName = provider === 'google' ? `Google ${role.title()} User` : `GitHub ${role.title()} Developer`;
      
      const response = await authService.oauthLogin({
        provider,
        email: mockEmail,
        name: mockName,
        id: `${provider}_${Date.now()}`,
        role,
        avatar_url: provider === 'github' ? 'https://github.githubassets.com/images/modules/logos_page/Octocat.png' : 'https://www.google.com/favicon.ico'
      });

      const { user, profile, tokens } = response.data;
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user_role', user.role);
      
      setUser(user);
      setProfile(profile);
      return { success: true, user, profile };
    } catch (err) {
      const msg = err.response?.data?.error || 'OAuth sign in failed.';
      setError(msg);
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_role');
      setUser(null);
      setProfile(null);
    }
  };

  const toggleTheme = (newTheme) => {
    if (newTheme) {
      setTheme(newTheme);
    } else {
      setTheme(prev => prev === 'dark' ? 'light' : prev === 'light' ? 'system' : 'dark');
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      error,
      theme,
      login,
      register,
      oauthSignIn,
      logout,
      toggleTheme,
      setError,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
