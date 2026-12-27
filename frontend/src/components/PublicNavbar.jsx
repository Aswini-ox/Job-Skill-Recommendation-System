import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './brand/Logo';
import Button from './ui/Button';
import { 
  Home, 
  Info, 
  Briefcase, 
  MessageSquare, 
  Sun, 
  Moon, 
  Menu, 
  X,
  LogIn,
  UserPlus
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * PublicNavbar - Unauthenticated navigation per Phase 5 & 7
 * Desktop: [Logo] CareerMatch AI | Home  About  Find Jobs  Contact | 🌙  Sign In  Get Started
 * Mobile Menu: Home, About, Find Jobs, Contact, Sign In, Get Started, Theme
 */
export default function PublicNavbar({ healthStatus }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const drawerRef = useRef(null);

  // Close on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/about', label: 'About', icon: Info },
    { path: '/jobs', label: 'Find Jobs', icon: Briefcase, badge: '134k+' },
    { path: '/contact', label: 'Contact', icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-40 glass-header border-b border-surface-200/90 dark:border-dark-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: [Logo] CareerMatch AI */}
          <div className="flex items-center">
            <Link to="/" className="group flex items-center gap-2" aria-label="CareerMatch AI Home">
              <Logo size="md" showBadge badgeText="Pro" />
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav 
            className="hidden md:flex items-center gap-1 bg-surface-100/90 dark:bg-dark-900/90 p-1.5 rounded-2xl border border-surface-200/80 dark:border-dark-800 shadow-xs"
            aria-label="Main Navigation"
          >
            {navLinks.map((item) => {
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

          {/* Right: Dark mode toggle + Sign In + Get Started */}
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

            {/* Dark mode toggle (Desktop) */}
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

            {/* Desktop Auth CTA buttons */}
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="font-bold text-xs"
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  variant="primary"
                  size="sm"
                  className="shadow-sm shadow-brand-500/25 font-bold text-xs"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Mobile Hamburger Menu Toggle Button [☰] */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-surface-100 dark:hover:bg-dark-800 border border-surface-200 dark:border-dark-700 cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-brand-500"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-dark-900 dark:text-white" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Phase 7: Mobile Public Drawer with Backdrop */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-dark-950/40 backdrop-blur-xs animate-fade-in">
          <div 
            ref={drawerRef}
            className="border-b border-surface-200 dark:border-dark-800 bg-surface-0/98 dark:bg-dark-950/98 backdrop-blur-md px-5 py-5 space-y-4 shadow-2xl animate-slide-down max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            {/* Navigation links (Home, About, Find Jobs, Contact) */}
            <nav className="space-y-1" aria-label="Mobile Public Navigation">
              {navLinks.map((item) => {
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

            {/* Auth Buttons: Sign In, Get Started */}
            <div className="pt-3 border-t border-surface-200 dark:border-dark-800 space-y-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                <Button variant="outline" size="md" className="w-full font-bold justify-center min-h-[44px]" leftIcon={LogIn}>
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                <Button variant="primary" size="md" className="w-full font-bold shadow-sm shadow-brand-500/20 justify-center min-h-[44px]" leftIcon={UserPlus}>
                  Get Started Free
                </Button>
              </Link>
            </div>

            {/* Theme Toggle Button */}
            <div className="pt-3 border-t border-surface-200 dark:border-dark-800">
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
