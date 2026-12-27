import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Cpu, Layers, ArrowRight, ShieldCheck, Database, BarChart3 } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function AboutPage() { const highlights = [
    {
      icon: Database, title: '134, 854 Tech Job Postings', description: 'Comprehensive corpus spanning Software Engineering, DevOps, Cloud Architecture, ML, and Data Science across top global employers.' },
    { icon: Cpu, title: 'Hybrid TF-IDF & Cosine Distance', description: 'Dual-tier vectorization with sublinear term-frequency weighting, n-gram extraction, and cosine distance indexing for 0ms similarity lookup.' },
    { icon: Layers, title: '6-Dimension Fit Matrix', description: 'Head-to-head match benchmarking evaluating overall match, required core skills, title similarity, experience level, and preferred tooling.' },
    { icon: BarChart3, title: 'Live Market Intelligence', description: 'Real-time telemetry showing salary bands, remote work percentages, and top hiring technologies across 134k active positions.' },
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-16 animate-fade-up">
      { /* Hero */ }
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 dark:bg-brand-950/70 dark:border-brand-800/80 text-xs font-bold text-brand-700 dark:text-brand-300">
          <Sparkles className="w-4 h-4 text-brand-500" />
          <span>About CareerMatch AI</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-dark-900 dark:text-white tracking-tight leading-tight">
          Intelligent Career Guidance Backed by{ ' ' }
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-brand-500 to-accent-600 dark:from-brand-400 dark:to-accent-400">
            Machine Learning
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          CareerMatch AI was designed to eliminate the guesswork from tech hiring. By comparing your authentic skills and experience against 134,854 verified postings, our engine helps you identify your best job fits and the exact skills required to bridge any gap.
        </p>

        <div className="flex items-center justify-center gap-3 pt-4">
          <Link to="/jobs">
            <Button variant="primary" size="lg" rightIcon={ ArrowRight } className="font-bold">
              Explore 134k+ Jobs
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="outline" size="lg" className="font-bold">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      { /* 4 Core Pillars */ }
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        { highlights.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx }
              className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-3"
            >
              <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-dark-900 dark:text-white">{ item.title }</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                { item.description }
              </p>
            </div>
          );
        })}
      </section>

      { /* Architecture & Reliability Section */ }
      <section className="card p-8 sm:p-10 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-dark-900 dark:text-white">Production Reliability & Performance</h3>
            <p className="text-xs text-slate-500">Sub-second inference and real-time indexing</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 text-center">
            <span className="text-2xl font-black text-brand-600 dark:text-brand-400 block">134,854</span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Live Postings</span>
          </div>
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 text-center">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 block">&lt; 15ms</span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Matching Latency</span>
          </div>
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 text-center">
            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 block">100%</span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Real Tech Data</span>
          </div>
        </div>
      </section>
    </div>
  );
}
