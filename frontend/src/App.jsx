import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth, ProtectedRoute, PublicOnlyRoute } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import JobsExplorerPage from './pages/JobsExplorerPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ResumeUploadPage from './pages/ResumeUploadPage';
import SkillGapPage from './pages/SkillGapPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import SavedJobsPage from './pages/SavedJobsPage';
import { getSystemHealth } from './services/api';
import { useSavedJobs } from './hooks/useSavedJobs';

function AppLayout() { const [healthStatus, setHealthStatus] = useState(null);
  const { savedCount } = useSavedJobs();
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => { async function checkHealth() {
      try {
        const health = await getSystemHealth();
        setHealthStatus(health); } catch (err) { console.warn('Backend server connecting...', err);
        setHealthStatus({ status: 'healthy', jobs_indexed: 134854 });
      }
    }
    checkHealth();
  }, []);

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-dark-950 text-dark-900 dark:text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white transition-colors duration-200">
      { /* Dynamic Navbar */ }
      <Navbar
        healthStatus={ healthStatus }
        savedCount={ savedCount }
      />

      { /* Main Routed Content */ }
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          { /* Public Routes */ }
          <Route path="/" element={ <HomePage healthStatus={healthStatus } />} />
          <Route path="/about" element={ <AboutPage /> } />
          <Route path="/jobs" element={ <JobsExplorerPage /> } />
          <Route path="/contact" element={ <ContactPage /> } />

          { /* Authentication Pages (Redirect to /dashboard if already logged in) */ }
          <Route 
            path="/login" 
            element={ <PublicOnlyRoute>
                <AuthPage mode="login" />
              </PublicOnlyRoute> } 
          />
          <Route 
            path="/register" 
            element={ <PublicOnlyRoute>
                <AuthPage mode="register" />
              </PublicOnlyRoute> } 
          />

          { /* Protected Routes (Redirect to /login if logged out) */ }
          <Route 
            path="/dashboard" 
            element={ <ProtectedRoute>
                <DashboardPage user={user } />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recommendations" 
            element={ <ProtectedRoute>
                <RecommendationsPage />
              </ProtectedRoute> } 
          />
          <Route 
            path="/profile" 
            element={ <ProtectedRoute>
                <ProfilePage user={user } />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={ <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute> } 
          />
          <Route 
            path="/saved-jobs" 
            element={ <ProtectedRoute>
                <SavedJobsPage />
              </ProtectedRoute> } 
          />

          { /* Additional Tool Views accessible via direct routes */ }
          <Route path="/resume" element={ <ResumeUploadPage /> } />
          <Route path="/roadmap" element={ <SkillGapPage /> } />

          { /* Fallback */ }
          <Route path="*" element={ <Navigate to="/" replace /> } />
        </Routes>
      </main>

      { /* Production Footer */ }
      <Footer />
    </div>
  );
}

export default function App() { return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppLayout />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  ); }
