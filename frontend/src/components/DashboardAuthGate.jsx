import React from 'react';
import { Lock, Sparkles, Bookmark, TrendingUp, Compass, ArrowRight, Zap } from 'lucide-react';
import Button from './ui/Button';
import Badge from './ui/Badge';

export default function DashboardAuthGate({ onOpenAuth, onDemoLogin, onNavigate }) { return (
    <div className="max-w-4xl mx-auto py-8 animate-fade-up">
      <div className="card p-8 sm:p-12 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 shadow-2xl relative overflow-hidden text-center space-y-8">
        {/* Background ambient glow */ }
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        { /* Top Lock Badge */ }
        <div className="space-y-3 max-w-xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 dark:bg-brand-950/70 dark:border-brand-800 dark:text-brand-300 text-xs font-bold shadow-xs">
            <Lock className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <span>Candidate Portal Authentication</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-dark-900 dark:text-white tracking-tight leading-tight">
            Sign In to Access Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-brand-500 to-accent-600 dark:from-brand-400 dark:to-accent-400">
              Personalized Candidate Dashboard
            </span>
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            The candidate dashboard analyzes your private career roadmap, computes real-time TF-IDF fit against 134,854 verified tech jobs, and tracks your saved bookmarks.
          </p>
        </div>

        { /* What You Unlock Inside Grid */ }
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left relative z-10">
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-dark-900 dark:text-white">AI Job Recommendations</h4>
            <p className="text-3xs text-slate-500 dark:text-slate-400 leading-normal">
              Dynamic cosine distance and skill overlap matching tailored to your specific profile.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Bookmark className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-dark-900 dark:text-white">Saved Jobs Vault</h4>
            <p className="text-3xs text-slate-500 dark:text-slate-400 leading-normal">
              Bookmark target positions, track application statuses, and review listings anytime.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-dark-900 dark:text-white">Skill Gap Telemetry</h4>
            <p className="text-3xs text-slate-500 dark:text-slate-400 leading-normal">
              Head-to-head benchmarking comparing your skillset to current employer requirements.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-dark-900 dark:text-white">Market Intelligence</h4>
            <p className="text-3xs text-slate-500 dark:text-slate-400 leading-normal">
              Live statistics from 134,854 tech job listings covering top skills, salaries, and remote work.
            </p>
          </div>
        </div>

        { /* Action Buttons */ }
        <div className="space-y-4 max-w-md mx-auto relative z-10 pt-2">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto shadow-lg shadow-brand-500/25 font-bold"
              rightIcon={ ArrowRight }
              onClick={ () => onOpenAuth('login') }
            >
              Sign In to Dashboard
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto font-bold"
              onClick={ () => onOpenAuth('register') }
            >
              Create Free Account
            </Button>
          </div>

          { /* 1-Click Demo Shortcut */ }
          <div className="pt-4 border-t border-surface-200 dark:border-dark-800">
            <button
              onClick={ onDemoLogin }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:hover:bg-brand-900/80 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-bold transition-all transform hover:-translate-y-0.5 cursor-pointer shadow-xs"
            >
              <Zap className="w-4 h-4 text-brand-500" />
              <span>Quick 1-Click Sign-In with Demo Candidate Profile</span>
            </button>
            <p className="text-3xs text-slate-400 mt-1.5">
              Instantly loads candidate Alex Chen (Python Backend Engineer • 5 Skills • 6 yrs exp)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
