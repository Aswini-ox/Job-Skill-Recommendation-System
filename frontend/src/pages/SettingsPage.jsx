import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Settings, 
  User, 
  Moon, 
  Sun, 
  Monitor, 
  Bell, 
  ShieldCheck, 
  AlertTriangle, 
  Trash2, 
  Lock, 
  LogOut, 
  Laptop, 
  Globe2, 
  ArrowRight 
} from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/ui/Toast';

/**
 * Phase 15 - SaaS Settings Page (/settings)
 * Sections:
 * 1. Account: Personal info, Email, Account metadata
 * 2. Appearance: Light, Dark, System
 * 3. Notifications: Job alerts, Recommendation alerts, Skill recommendations, Email notifications
 * 4. Privacy: Recruiter visibility, Telemetry sharing
 * 5. Security: Change password, Session controls, Logout
 * 6. Danger Zone: Delete account with confirmation
 */
export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { addToast } = useToast();

  // Notification Preferences
  const [notifications, setNotifications] = useState({
    jobAlerts: true,
    recommendationAlerts: true,
    skillRecommendations: true,
    emailDigest: false,
  });

  // Privacy Preferences
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public', // 'public' | 'private'
    shareTelemetry: true,
  });

  // Security Form
  const [passwordState, setPasswordState] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Active Tab for Settings sections
  const [activeSection, setActiveSection] = useState('all');

  const handleToggleNotification = (key) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      addToast({
        type: 'success',
        title: 'Preferences Saved',
        message: 'Your notification preferences have been updated.',
      });
      return updated;
    });
  };

  const handleTogglePrivacy = (key, value) => {
    setPrivacy((prev) => {
      const updated = { ...prev, [key]: value !== undefined ? value : !prev[key] };
      addToast({
        type: 'success',
        title: 'Privacy Settings Updated',
        message: 'Your visibility settings have been saved.',
      });
      return updated;
    });
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwordState.currentPassword) {
      errs.currentPassword = 'Current password is required';
    }
    if (!passwordState.newPassword) {
      errs.newPassword = 'New password is required';
    } else if (passwordState.newPassword.length < 6) {
      errs.newPassword = 'Password must be at least 6 characters';
    }
    if (passwordState.newPassword !== passwordState.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setPasswordState({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordErrors({});
      addToast({
        type: 'success',
        title: 'Password Changed Successfully',
        message: 'Your login credentials have been updated.',
      });
    }, 450);
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      'WARNING: Are you sure you want to permanently delete your CareerMatch AI candidate account?\n\nThis will purge your profile, saved bookmarks, and custom roadmap weights. This operation cannot be undone.'
    );

    if (confirmed) {
      logout();
      addToast({
        type: 'info',
        title: 'Account Permanently Deleted',
        message: 'Your candidate session and local records have been cleared.',
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-8 animate-fade-up">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-dark-900 dark:text-white tracking-tight">
          Platform Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your candidate profile, appearance preferences, alerts, and account security
        </p>
      </div>

      {/* 1. SECTION: ACCOUNT INFORMATION */}
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              Account Overview
            </h3>
          </div>
          <Link to="/profile">
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} className="font-bold text-xs">
              Edit Full Profile
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">
              Candidate Name
            </span>
            <p className="font-bold text-dark-900 dark:text-white mt-1 text-sm">{user?.name || 'Alex Chen'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">
              Primary Email
            </span>
            <p className="font-bold text-dark-900 dark:text-white mt-1 text-sm">{user?.email || 'alex.chen@careermatch.ai'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">
              Target Role
            </span>
            <p className="font-bold text-brand-600 dark:text-brand-400 mt-1">{user?.role || 'Python Backend Engineer'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">
              Membership Level
            </span>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="brand" size="xs">Candidate PRO</Badge>
              <Badge variant="success" size="xs" dot>Active</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SECTION: APPEARANCE & THEME (SYNCHRONIZED LIGHT / DARK / SYSTEM) */}
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2.5">
            <Sun className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              Appearance & Theme
            </h3>
          </div>
          <Badge variant="brand" size="xs">
            {theme === 'system' ? `System (${resolvedTheme})` : theme.toUpperCase()}
          </Badge>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Choose your interface preference. Synchronized in real time with the Navbar quick-toggle and persisted across all devices.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Light Button */}
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-brand-50/60 border-brand-500 shadow-md shadow-brand-500/10 dark:bg-dark-800'
                : 'bg-surface-50 hover:bg-surface-100 dark:bg-dark-850 border-surface-200 dark:border-dark-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Sun className="w-4 h-4" />
              </div>
              {theme === 'light' && (
                <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
              )}
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark-900 dark:text-white">Light Mode</h4>
              <p className="text-3xs text-slate-500 dark:text-slate-400 mt-0.5">High-contrast bright surface</p>
            </div>
          </button>

          {/* Dark Button */}
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-brand-50/60 border-brand-500 shadow-md shadow-brand-500/10 dark:bg-dark-800'
                : 'bg-surface-50 hover:bg-surface-100 dark:bg-dark-850 border-surface-200 dark:border-dark-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Moon className="w-4 h-4" />
              </div>
              {theme === 'dark' && (
                <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
              )}
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark-900 dark:text-white">Dark Mode</h4>
              <p className="text-3xs text-slate-500 dark:text-slate-400 mt-0.5">True deep slate contrast</p>
            </div>
          </button>

          {/* System Button */}
          <button
            type="button"
            onClick={() => setTheme('system')}
            className={`p-4 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
              theme === 'system'
                ? 'bg-brand-50/60 border-brand-500 shadow-md shadow-brand-500/10 dark:bg-dark-800'
                : 'bg-surface-50 hover:bg-surface-100 dark:bg-dark-850 border-surface-200 dark:border-dark-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-slate-500/10 text-slate-500 flex items-center justify-center">
                <Monitor className="w-4 h-4" />
              </div>
              {theme === 'system' && (
                <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
              )}
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark-900 dark:text-white">System Preference</h4>
              <p className="text-3xs text-slate-500 dark:text-slate-400 mt-0.5">Follows OS theme automatically</p>
            </div>
          </button>
        </div>
      </div>

      {/* 3. SECTION: NOTIFICATION PREFERENCES */}
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-surface-200 dark:border-dark-800">
          <Bell className="w-4 h-4 text-purple-500" />
          <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
            Notification Alerts
          </h3>
        </div>

        <div className="space-y-3">
          {/* Item 1: Job Alerts */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">High-Match Job Alerts</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Notify when new positions exceed 80% qualification fit with your profile
              </span>
            </div>
            <input
              type="checkbox"
              checked={notifications.jobAlerts}
              onChange={() => handleToggleNotification('jobAlerts')}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </div>

          {/* Item 2: Recommendation Alerts */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">Recommendation Alerts</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Notify when the 134k database indexes new tech jobs in your domain
              </span>
            </div>
            <input
              type="checkbox"
              checked={notifications.recommendationAlerts}
              onChange={() => handleToggleNotification('recommendationAlerts')}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </div>

          {/* Item 3: Skill Recommendations */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">Skill Recommendations</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Receive suggestions for high-leverage skills to bridge match gaps
              </span>
            </div>
            <input
              type="checkbox"
              checked={notifications.skillRecommendations}
              onChange={() => handleToggleNotification('skillRecommendations')}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </div>

          {/* Item 4: Email Notifications */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">Email Weekly Digest</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Weekly curated summary of top hiring trends and target compensation
              </span>
            </div>
            <input
              type="checkbox"
              checked={notifications.emailDigest}
              onChange={() => handleToggleNotification('emailDigest')}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 4. SECTION: PRIVACY */}
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-surface-200 dark:border-dark-800">
          <Globe2 className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
            Privacy & Visibility
          </h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">Candidate Searchability</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Allow verified technical recruiters to discover your skill profile
              </span>
            </div>
            <select
              value={privacy.profileVisibility}
              onChange={(e) => handleTogglePrivacy('profileVisibility', e.target.value)}
              className="select-base sm:w-44 text-xs font-bold"
            >
              <option value="public">Discoverable (Public)</option>
              <option value="private">Private (Only You)</option>
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-dark-900 dark:text-white block">Anonymous Model Training Data</span>
              <span className="text-2xs text-slate-500 dark:text-slate-400">
                Contribute anonymized skill vectors to optimize TF-IDF cosine distance weights
              </span>
            </div>
            <input
              type="checkbox"
              checked={privacy.shareTelemetry}
              onChange={() => handleTogglePrivacy('shareTelemetry')}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 5. SECTION: SECURITY & SESSIONS */}
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              Security & Credentials
            </h3>
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={logout}
            leftIcon={LogOut}
            className="text-danger-500 hover:bg-danger-500/10 font-bold"
          >
            Sign Out of Device
          </Button>
        </div>

        {/* Change Password Form */}
        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <h4 className="text-xs font-bold text-dark-900 dark:text-white">Change Account Password</h4>

          <div className="space-y-3">
            <Input
              label="Current Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={passwordState.currentPassword}
              onChange={(e) => setPasswordState(p => ({ ...p, currentPassword: e.target.value }))}
              error={passwordErrors.currentPassword}
              leftIcon={Lock}
            />

            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={passwordState.newPassword}
              onChange={(e) => setPasswordState(p => ({ ...p, newPassword: e.target.value }))}
              error={passwordErrors.newPassword}
              leftIcon={Lock}
            />

            <Input
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={passwordState.confirmPassword}
              onChange={(e) => setPasswordState(p => ({ ...p, confirmPassword: e.target.value }))}
              error={passwordErrors.confirmPassword}
              leftIcon={Lock}
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-2xs font-semibold text-slate-500 hover:text-dark-900 dark:hover:text-white"
              >
                {showPassword ? 'Hide password characters' : 'Show password characters'}
              </button>

              <Button
                type="submit"
                variant="outline"
                size="sm"
                isLoading={isUpdatingPassword}
                className="font-bold text-xs"
              >
                Update Password
              </Button>
            </div>
          </div>
        </form>

        {/* Active Session Info */}
        <div className="pt-3 border-t border-surface-200 dark:border-dark-800">
          <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Active Authentication Session
          </span>
          <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <Laptop className="w-5 h-5 text-brand-500" />
              <div>
                <span className="font-bold text-dark-900 dark:text-white block">Current Device Session</span>
                <span className="text-3xs text-slate-400">Windows • Chrome / Edge • Active Now</span>
              </div>
            </div>
            <Badge variant="success" size="xs" dot>Connected</Badge>
          </div>
        </div>
      </div>

      {/* 6. SECTION: DANGER ZONE */}
      <div className="card p-6 sm:p-8 bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-rose-200 dark:border-rose-900/60 text-danger-500">
          <AlertTriangle className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Danger Zone</h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-dark-900 dark:text-white">Delete Candidate Account</h4>
            <p className="text-2xs text-slate-500 dark:text-slate-400">
              Permanently purge your verified candidate account, saved job bookmarks, and custom roadmap weights.
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            leftIcon={Trash2}
            onClick={handleDeleteAccount}
            className="font-bold shrink-0"
          >
            Delete Account
          </Button>
        </div>
      </div>
    </div>
  );
}
