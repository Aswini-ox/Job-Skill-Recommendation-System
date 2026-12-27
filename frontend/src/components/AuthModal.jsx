import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';
import Logo from './brand/Logo';
import Badge from './ui/Badge';
import { Mail, Lock, User, CheckCircle2, ArrowRight, AlertCircle, Check } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, defaultMode = 'login', onAuthSuccess }) { const [mode, setMode] = useState(defaultMode); // 'login', 'register', or 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetRole, setTargetRole] = useState('Python Backend Engineer');
  const [rememberMe, setRememberMe] = useState(true);

  // States: loading, error, success
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({ });
  const [successMessage, setSuccessMessage] = useState(null);

  // Sync mode when defaultMode or modal visibility changes
  useEffect(() => { setMode(defaultMode);
    setError(null);
    setFieldErrors({ });
    setSuccessMessage(null);
  }, [defaultMode, isOpen]);

  const validate = () => { const errors = { };
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{ 2, 4 }$/;

    if (!email.trim()) { errors.email = 'Email address is required.'; } else if (!emailRegex.test(email.trim())) { errors.email = 'Please provide a valid email format.'; }

    if (mode !== 'forgot') { if (!password) {
        errors.password = 'Password is required.'; } else if (password.length < 6) { errors.password = 'Password must be at least 6 characters.'; }
    }

    if (mode === 'register') { if (!name.trim()) {
        errors.name = 'Full name is required.'; }
      if (password !== confirmPassword) { errors.confirmPassword = 'Passwords do not match.'; }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => { e.preventDefault();
    setError(null);

    if (!validate()) {
      return; }

    setIsLoading(true);

    if (mode === 'forgot') { setTimeout(() => {
        setIsLoading(false);
        setSuccessMessage(`Password reset link sent to ${email }. Check your inbox!`);
        setTimeout(() => { setMode('login');
          setSuccessMessage(null); }, 2500);
      }, 700);
      return;
    }

    // Simulate login or registration authentication
    setTimeout(() => { setIsLoading(false);
      setSuccessMessage(mode === 'login' ? 'Signed in successfully!' : 'Account registered successfully!');

      const authenticatedUser = {
        name: mode === 'register' ? name : (email.split('@')[0].replace('.', ' ') || 'Alex Chen'), email: email.trim(), role: targetRole, headline: `${targetRole } • Active Candidate`,
        skills: ['Python', 'SQL', 'Docker', 'AWS', 'FastAPI'],
      };

      if (rememberMe) { localStorage.setItem('careermatch_user', JSON.stringify(authenticatedUser)); }

      setTimeout(() => { if (onAuthSuccess) onAuthSuccess(authenticatedUser);
        onClose(); }, 800);
    }, 800);
  };

  return (
    <Modal
      isOpen={ isOpen }
      onClose={ onClose }
      maxWidth="max-w-md"
    >
      <div className="space-y-6">
        { /* CareerMatch AI Branding Header */ }
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo size="md" showBadge />
          </div>
          <h3 className="text-xl font-black text-dark-900 dark:text-white tracking-tight">
            { mode === 'login' && 'Sign In to CareerMatch' }
            { mode === 'register' && 'Create Your Candidate Account' }
            { mode === 'forgot' && 'Reset Your Password' }
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            { mode === 'login' && 'Access precision AI job matches, custom weights, and saved roadmaps.' }
            { mode === 'register' && 'Unlock candidate benchmarking and 134, 854 verified tech opportunities.' }
            { mode === 'forgot' && 'Enter your registered email and we will send recovery instructions.' }
          </p>
        </div>

        { /* Global Error State Alert */ }
        { error && (
          <div className="p-3.5 rounded-2xl bg-danger-500/10 border border-danger-500/20 text-danger-600 dark:text-danger-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error }</span>
          </div>
        )}

        { /* Success State Alert */ }
        { successMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fade-up">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage }</span>
          </div>
        )}

        { /* Authentication Form */ }
        <form onSubmit={ handleSubmit } className="space-y-4">
          { /* Register: Name & Target Role */ }
          { mode === 'register' && (
            <>
              <Input
                label="Full Name"
                type="text"
                placeholder="e.g. Alex Chen"
                leftIcon={User }
                value={ name }
                onChange={ (e) => setName(e.target.value) }
                error={ fieldErrors.name }
                disabled={ isLoading }
                required
              />

              <div className="space-y-1.5">
                <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Target Role
                </label>
                <div className="relative">
                  <select
                    value={ targetRole }
                    onChange={ (e) => setTargetRole(e.target.value) }
                    disabled={ isLoading }
                    className="select-base"
                  >
                    <option value="Python Backend Engineer">Python Backend Engineer</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="DevOps & Cloud Engineer">DevOps & Cloud Engineer</option>
                  </select>
                </div>
              </div>
            </>
          )}

          { /* Email */ }
          <Input
            label="Email Address"
            type="email"
            placeholder="you@domain.com"
            leftIcon={ Mail }
            value={ email }
            onChange={ (e) => setEmail(e.target.value) }
            error={ fieldErrors.email }
            disabled={ isLoading }
            required
          />

          { /* Password (for Login & Register) */ }
          { mode !== 'forgot' && (
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={Lock }
              value={ password }
              onChange={ (e) => setPassword(e.target.value) }
              error={ fieldErrors.password }
              disabled={ isLoading }
              required
            />
          )}

          { /* Register: Confirm Password */ }
          { mode === 'register' && (
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              leftIcon={Lock }
              value={ confirmPassword }
              onChange={ (e) => setConfirmPassword(e.target.value) }
              error={ fieldErrors.confirmPassword }
              disabled={ isLoading }
              required
            />
          )}

          { /* Login Options: Remember Me & Forgot Password */ }
          { mode === 'login' && (
            <div className="flex items-center justify-between text-2xs">
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe }
                  onChange={ (e) => setRememberMe(e.target.checked) }
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={ () => { setMode('forgot'); setError(null); }}
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          { /* Submit Action Button */ }
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full shadow-md shadow-brand-500/25"
            isLoading={ isLoading }
            rightIcon={ ArrowRight }
          >
            { mode === 'login' && 'Sign In to Account' }
            { mode === 'register' && 'Create Candidate Profile' }
            { mode === 'forgot' && 'Send Reset Instructions' }
          </Button>
        </form>

        { /* Mode Switcher CTAs */ }
        <div className="pt-4 border-t border-surface-200 dark:border-dark-800 text-center text-xs text-slate-500 dark:text-slate-400">
          { mode === 'login' && (
            <span>
              Don't have an account?{' ' }
              <button
                type="button"
                onClick={ () => { setMode('register'); setError(null); setFieldErrors({ }); }}
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Get Started Free
              </button>
            </span>
          )}

          { mode === 'register' && (
            <span>
              Already have an account?{' ' }
              <button
                type="button"
                onClick={ () => { setMode('login'); setError(null); setFieldErrors({ }); }}
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Sign In
              </button>
            </span>
          )}

          { mode === 'forgot' && (
            <span>
              Remembered your password?{' ' }
              <button
                type="button"
                onClick={ () => { setMode('login'); setError(null); setFieldErrors({ }); }}
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Back to Sign In
              </button>
            </span>
          )}
        </div>
      </div>
    </Modal>
  );
}
