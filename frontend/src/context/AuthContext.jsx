import React, { createContext, useContext, useState, useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('careermatch_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse stored user', e);
        return null;
      }
    }
    return null;
  });

  const navigate = useNavigate();

  const login = (userData, redirectPath = '/dashboard') => {
    setUser(userData);
    localStorage.setItem('careermatch_user', JSON.stringify(userData));
    navigate(redirectPath);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('careermatch_user');
    navigate('/login');
  };

  const demoLogin = (redirectPath = '/dashboard') => {
    const demoUser = {
      name: 'Alex Chen',
      email: 'alex.chen@careermatch.ai',
      role: 'Python Backend Engineer',
      headline: 'Senior Full Stack & Python Engineer • Active Candidate',
      experienceLevel: 'Senior (5+ years)',
      yearsExperience: '6',
      location: 'San Francisco, CA (Remote)',
      skills: ['Python', 'SQL', 'Docker', 'AWS', 'FastAPI', 'PostgreSQL', 'Git'],
      educationDegree: 'B.S. Computer Science',
      educationSchool: 'University of California, Berkeley',
    };
    login(demoUser, redirectPath);
  };

  const updateUser = (updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem('careermatch_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        demoLogin,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/**
 * Route guard for protected views:
 * If user is logged out, redirects to /login preserving intended destination
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

/**
 * Route guard for public-only views (e.g. /login, /register):
 * If user is already logged in, redirects directly to /dashboard
 */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const destination = location.state?.from || '/dashboard';

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  return children;
}
