import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './brand/Logo';
import Avatar from './ui/Avatar';
import Button from './ui/Button';
import { 
  LayoutDashboard, 
  Briefcase, 
  Sparkles, 
  Bookmark, 
  User, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  ChevronDown, 
  Menu, 
  X,
  MessageSquare 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

/**
 * AuthenticatedNavbar - Candidate navigation per Phase 6, 7 & 16
 * Desktop: [Logo] CareerMatch AI | Dashboard  Find Jobs  AI Recommendations  Contact | 🌙  [Avatar ▼]
 * Dropdown (Phase 16):
 * ┌─────────────────────────┐
 * │ 👤 [Real User Name]     │
 * │    [Real Email]         │
 * ├─────────────────────────┤
 * │ Profile                 │
 * │ Settings                │
 * │ Saved Jobs              │
 * ├─────────────────────────┤
 * │ Logout                  │
 * └─────────────────────────┘
 */
export default function AuthenticatedNavbar({ healthStatus, savedCount = 0 }) {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  // Close on route change
  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const desktopLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/jobs', label: 'Find Jobs', icon: Briefcase, badge: '134k+' },
    { path: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
    { path: '/contact', label: 'Contact', icon: MessageSquare },
  ];

  // Mobile menu links strictly ordered per Phase 7
  const mobileMenuLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/jobs', label: 'Find Jobs', icon: Briefcase, badge: '134k+' },
    { path: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
    { path: '/contact', label: 'Contact', icon: MessageSquare },
    { path: '/saved-jobs', label: 'Saved Jobs', icon: Bookmark, badge: savedCount > 0 ? `${savedCount}` : null },
    { path: '/profile', label: 'Profile', icon: User },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const userName = user?.name || 'Alex Chen';
  const userEmail = user?.email || 'alex.chen@careermatch.ai';
  const userRole = user?.role || 'Python Backend Engineer';

  return (
    <header className="sticky top-0 z-40 glass-header border-b border-surface-200/90 dark:border-dark-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: [Logo] CareerMatch AI */}
          <div className="flex items-center">
            <Link to="/dashboard" className="group flex items-center gap-2" aria-label="CareerMatch AI Dashboard">
              <Logo size="md" showBadge badgeText="PRO" />
            </Link>
          </div>

          {/* Center: Dashboard, Find Jobs, AI Recommendations */}
          <nav 
            className="hidden md:flex items-center gap-1 bg-surface-100/90 dark:bg-dark-900/90 p-1.5 rounded-2xl border border-surface-200/80 dark:border-dark-800 shadow-xs"
            aria-label="Candidate Navigation"
          >
            {desktopLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-surface-0 text-brand-600 shadow-sm dark:bg-dark-800 dark:text-brand-400 dark:shadow-dark-card'
                      : 'text-slate-600 hover:text-dark-900 hover:bg-surface-200/60 dark:text-slate-300 dark:hover:text-white dark:hover:bg-dark-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`px-1.5 py-0.2 rounded-md text-3xs font-extrabold uppercase ${
                      isActive 
                        ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300' 
                        : 'bg-surface-200 text-slate-600 dark:bg-dark-750 dark:text-slate-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Dark mode toggle + User Avatar / Profile dropdown */}
          <div className="flex items-center gap-2.5">
            {/* Live Job Counter indicator */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-50 border border-surface-200 dark:bg-dark-900 dark:border-dark-800 text-xs shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success-500" />
              </span>
              <span className="text-slate-600 dark:text-slate-300 font-semibold text-3xs tracking-wide">
                134,854 Jobs Live
              </span>
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-surface-100 hover:bg-surface-200 text-slate-600 dark:bg-dark-800 dark:hover:bg-dark-750 dark:text-amber-400 border border-surface-200 dark:border-dark-700 transition-all duration-200 cursor-pointer shadow-xs hover:scale-105"
              title={resolvedTheme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle theme"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform rotate-0 duration-300" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 transition-transform -rotate-12 duration-300" />
              )}
            </button>

            {/* User avatar / profile dropdown (Phase 16) */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Candidate user menu"
                className="flex items-center gap-2 p-1.5 pr-2.5 rounded-2xl bg-surface-50 hover:bg-surface-100 dark:bg-dark-900 dark:hover:bg-dark-850 border border-surface-200 dark:border-dark-800 transition-all cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <Avatar name={userName} size="sm" status="online" />
                <span className="hidden sm:inline-block text-xs font-bold text-dark-900 dark:text-white max-w-[100px] truncate">
                  {userName.split(' ')[0]}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Profile Dropdown Menu */}
              {dropdownOpen && (
                <div
                  role="menu"
                  aria-orientation="vertical"
                  aria-label="Candidate Account Options"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface-0 dark:bg-dark-900 border border-surface-200 dark:border-dark-800 shadow-2xl py-2 z-50 animate-scale-in"
                >
                  {/* Header: 👤 [Real User Name] / [Real Email] */}
                  <div className="px-4 py-3 border-b border-surface-200 dark:border-dark-800 flex items-center gap-3">
                    <Avatar name={userName} size="sm" status="online" />
                    <div className="min-w-0 flex-1">
                      <p className="text-3xs font-black text-dark-900 dark:text-white truncate">{userName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{userEmail}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.2 rounded-md text-xs font-extrabold bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                        {userRole}
                      </span>
                    </div>
                  </div>

                  {/* Links: Profile, Settings, Saved Jobs */}
                  <div className="py-1">
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                        location.pathname === '/profile'
                          ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-surface-100 dark:hover:bg-dark-800'
                      }`}
                    >
                      <User className="w-4 h-4 text-brand-500" />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/settings"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                        location.pathname === '/settings'
                          ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-surface-100 dark:hover:bg-dark-800'
                      }`}
                    >
                      <Settings className="w-4 h-4 text-brand-500" />
                      <span>Settings</span>
                    </Link>

                    <Link
                      to="/saved-jobs"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        location.pathname === '/saved-jobs'
                          ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-surface-100 dark:hover:bg-dark-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Bookmark className="w-4 h-4 text-amber-500" />
                        <span>Saved Jobs</span>
                      </div>
                      {savedCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-md text-3xs font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                          {savedCount}
                        </span>
                      )}
                    </Link>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-surface-200 dark:border-dark-800 my-1" role="separator" />

                  {/* Logout: clears auth and redirects to /login */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { logout(); setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-danger-500 hover:bg-danger-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-danger-500" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-surface-100 dark:hover:bg-dark-800 border border-surface-200 dark:border-dark-700 cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
              aria-label="Toggle candidate mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-dark-900 dark:text-white" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Phase 7: Authenticated Mobile Menu Drawer with Backdrop */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-dark-950/40 backdrop-blur-xs animate-fade-in">
          <div 
            ref={mobileDrawerRef}
            className="border-b border-surface-200 dark:border-dark-800 bg-surface-0/98 dark:bg-dark-950/98 backdrop-blur-md px-5 py-5 space-y-4 shadow-2xl animate-slide-down max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            {/* User Profile Card summary */}
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-900 border border-surface-200 dark:border-dark-800 flex items-center gap-3">
              <Avatar name={userName} size="md" status="online" />
              <div className="min-w-0 flex-1">
                <span className="text-sm font-bold text-dark-900 dark:text-white block truncate">{userName}</span>
                <span className="text-3xs text-slate-400 block truncate">{userEmail}</span>
                <span className="text-3xs font-semibold text-brand-600 dark:text-brand-400 block truncate mt-0.5">{userRole}</span>
              </div>
            </div>

            {/* Exact Phase 7 Ordered Links: Dashboard, Find Jobs, AI Recommendations, Saved Jobs, Profile, Settings */}
            <nav className="space-y-1" aria-label="Mobile Candidate Navigation">
              {mobileMenuLinks.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-colors cursor-pointer min-h-[44px] ${
                      isActive
                        ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
                        : 'text-slate-700 hover:bg-surface-100 dark:text-slate-200 dark:hover:bg-dark-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-current" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-md text-3xs font-extrabold bg-surface-200 dark:bg-dark-800">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Logout Action (7th in list) */}
            <div className="pt-2 border-t border-surface-200 dark:border-dark-800">
              <button
                type="button"
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-danger-500 hover:bg-danger-500/10 transition-colors cursor-pointer min-h-[44px]"
              >
                <LogOut className="w-5 h-5 text-danger-500" />
                <span>Logout</span>
              </button>
            </div>

            {/* Theme Toggle (8th in list) */}
            <div className="pt-2 border-t border-surface-200 dark:border-dark-800">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-surface-100 hover:bg-surface-200 dark:bg-dark-900 dark:hover:bg-dark-850 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer min-h-[44px]"
              >
                <div className="flex items-center gap-2.5">
                  {resolvedTheme === 'dark' ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-500" />
                  )}
                  <span>Appearance Theme</span>
                </div>
                <span className="text-3xs uppercase font-extrabold px-2 py-0.5 rounded-md bg-surface-200 dark:bg-dark-800">
                  {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
