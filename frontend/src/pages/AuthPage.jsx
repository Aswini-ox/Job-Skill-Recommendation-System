import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, Eye, EyeOff, CheckCircle2, Zap, Briefcase, KeyRound, ArrowLeft } from 'lucide-react';
import Logo from '../components/brand/Logo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';

/**
 * Phase 9 - Authentication Pages
 * Supports:
 * - Login: Validate -> Authenticate -> Redirect /dashboard
 * - Register: Validate -> Create Account -> Authenticate -> Redirect /dashboard
 * - Forgot Password: Enter email -> Validate -> Send recovery dispatch -> Confirmation
 */
export default function AuthPage({ mode: initialMode = 'login' }) { const [currentMode, setCurrentMode] = useState(initialMode);
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  useEffect(() => { setCurrentMode(initialMode); }, [initialMode]);

  const redirectPath = location.state?.from || '/dashboard';

  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'Python Backend Engineer', rememberMe: true });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const isLogin = currentMode === 'login';
  const isRegister = currentMode === 'register';
  const isForgot = currentMode === 'forgot';

  const handleChange = (e) => { const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) { setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => { const newErrors = { };
    if (!formData.email.trim()) { newErrors.email = 'Email address is required'; } else if (!/\S+@\S+\.\S+/.test(formData.email)) { newErrors.email = 'Please enter a valid email address'; }

    if (!isForgot) { if (!formData.password) {
        newErrors.password = 'Password is required'; } else if (formData.password.length < 6) { newErrors.password = 'Password must be at least 6 characters'; }
    }

    if (isRegister) { if (!formData.name.trim()) {
        newErrors.name = 'Full name is required'; }
      if (formData.password !== formData.confirmPassword) { newErrors.confirmPassword = 'Passwords do not match'; }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => { e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    if (isForgot) {
      setTimeout(() => {
        setIsSubmitting(false);
        setForgotSent(true);
        addToast({
          type: 'info', title: 'Recovery Email Sent', message: `Password reset instructions dispatched to ${formData.email }.`,
        });
      }, 500);
      return;
    }

    // Login or Register flow
    setTimeout(() => { setIsSubmitting(false);
      const candidateUser = {
        name: isLogin 
          ? (formData.email.split('@')[0].replace('.', ' ') || 'Candidate') 
          : formData.name, email: formData.email, role: formData.role || 'Python Backend Engineer', headline: `${formData.role || 'Tech Professional' } • Verified Candidate`,
        skills: ['Python', 'SQL', 'Docker', 'AWS', 'FastAPI', 'PostgreSQL', 'Git'],
      };
      
      login(candidateUser, redirectPath);
      
      addToast({ type: 'success', title: isLogin ? 'Welcome Back!' : 'Account Created Successfully!', message: `Signed in as ${candidateUser.name }. Navigating to Candidate Dashboard.`,
      });
    }, 450);
  };

  const handleDemoSignIn = () => { demoLogin(redirectPath);
    addToast({
      type: 'info', title: 'Demo Candidate Profile Activated', message: 'Logged in as Alex Chen (Senior Python Backend Engineer).' });
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10 px-4 animate-fade-up">
      <div className="w-full max-w-md bg-surface-0 dark:bg-dark-900 border border-surface-200 dark:border-dark-800 rounded-3xl shadow-2xl p-8 space-y-6 relative overflow-hidden">
        { /* Subtle Ambient Glow */ }
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        { /* Brand header */ }
        <div className="text-center space-y-2 relative z-10">
          <div className="flex justify-center mb-2">
            <Logo size="lg" showBadge badgeText="AI" />
          </div>
          <h2 className="text-2xl font-black text-dark-900 dark:text-white tracking-tight">
            { isLogin && 'Sign In to Your Account' }
            { isRegister && 'Create Candidate Account' }
            { isForgot && 'Reset Your Password' }
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            { isLogin && 'Access personalized matching intelligence and saved jobs' }
            { isRegister && 'Join CareerMatch AI to explore 134, 854+ tech opportunities' }
            { isForgot && 'Enter your account email to receive a recovery link' }
          </p>
        </div>

        { /* 1-Click Demo Candidate Shortcut for Quick Testing (on Login/Register) */ }
        { !isForgot && (
          <div className="p-3.5 rounded-2xl bg-brand-50/80 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/80 text-center space-y-2 relative z-10">
            <p className="text-3xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-300">
              Instant Recruiter / Reviewer Access
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full bg-surface-0 dark:bg-dark-900 font-bold text-xs hover:border-brand-500 cursor-pointer shadow-xs"
              leftIcon={Zap }
              onClick={ handleDemoSignIn }
            >
              1-Click Sign In with Demo Candidate
            </Button>
          </div>
        )}

        { !isForgot && (
          <div className="relative flex items-center justify-center">
            <div className="border-t border-surface-200 dark:border-dark-800 w-full" />
            <span className="bg-surface-0 dark:bg-dark-900 px-3 text-3xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Or continue with email
            </span>
          </div>
        ) }

        { /* Forgot Password Success State */ }
        { isForgot && forgotSent ? (
          <div className="space-y-4 text-center py-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-dark-900 dark:text-white">Reset Link Dispatched</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              We have sent password recovery instructions to <span className="font-bold text-dark-900 dark:text-white">{formData.email }</span>.
            </p>
            <Button
              variant="primary"
              size="md"
              className="w-full font-bold justify-center"
              onClick={ () => {
                setForgotSent(false);
                setCurrentMode('login'); }}
              leftIcon={ ArrowLeft }
            >
              Return to Sign In
            </Button>
          </div>
        ) : (
          /* Main Authentication Form */
          <form onSubmit={ handleSubmit } className="space-y-4 relative z-10">
            {isRegister && (
              <Input
                label="Full Name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Alex Chen"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                leftIcon={User}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              leftIcon={Mail}
              required
            />

            {isRegister && (
              <Input
                label="Target Professional Role"
                name="role"
                placeholder="e.g. Python Backend Engineer"
                value={formData.role}
                onChange={handleChange}
                leftIcon={Briefcase}
                helperText="Customizes your initial AI match weights"
              />
            )}

            {!isForgot && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setCurrentMode('forgot')}
                      className="text-3xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    leftIcon={Lock}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {isRegister && (
              <div className="space-y-1.5">
                <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Confirm Password
                </label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  leftIcon={Lock}
                  required
                />
              </div>
            )}

            { /* Remember Me on Login */ }
            { isLogin && (
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe }
                    onChange={ handleChange }
                    className="w-3.5 h-3.5 text-brand-600 rounded cursor-pointer"
                  />
                  <span className="text-2xs text-slate-600 dark:text-slate-400 font-medium">
                    Keep me signed in on this device
                  </span>
                </label>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold shadow-md shadow-brand-500/25 justify-center"
              isLoading={ isSubmitting }
              rightIcon={ isForgot ? KeyRound : ArrowRight }
            >
              { isLogin && 'Sign In to Dashboard' }
              { isRegister && 'Create Free Account' }
              { isForgot && 'Dispatch Reset Link' }
            </Button>
          </form>
        )}

        { /* Footer Mode Switcher */ }
        <div className="text-center pt-2 text-xs text-slate-500 dark:text-slate-400 relative z-10">
          { isLogin && (
            <>
              Don't have an account?{' ' }
              <button 
                type="button"
                onClick={ () => setCurrentMode('register') } 
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
              >
                Create free account
              </button>
            </>
          )}

          { isRegister && (
            <>
              Already have an account?{' ' }
              <button 
                type="button"
                onClick={ () => setCurrentMode('login') } 
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
              >
                Sign in here
              </button>
            </>
          )}

          { isForgot && (
            <button 
              type="button"
              onClick={() => setCurrentMode('login') } 
              className="inline-flex items-center gap-1.5 font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
