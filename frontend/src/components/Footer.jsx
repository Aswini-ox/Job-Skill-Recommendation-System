import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './brand/Logo';
import { Sparkles, Database, Cpu, ExternalLink } from 'lucide-react';

/**
 * Responsive Footer with semantic router links
 */
export default function Footer() {
  return (
    <footer className="border-t border-surface-200 dark:border-dark-800 bg-surface-0 dark:bg-dark-950 transition-colors mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand Info */}
          <div className="sm:col-span-2 space-y-4">
            <Logo size="md" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium max-w-md leading-relaxed">
              CareerMatch AI is an intelligent career acceleration platform combining natural language processing, TF-IDF semantic search, and skill taxonomy matching over 134,854 verified tech job listings.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-bold bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800">
                <Database className="w-3 h-3" /> 134,854 Indexed Jobs
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-bold bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800">
                <Cpu className="w-3 h-3" /> Hybrid Recommender
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                <Sparkles className="w-3 h-3" /> Python 3.14 + React 18
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-2xs font-bold uppercase tracking-wider text-dark-900 dark:text-white">
              Platform
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Find Jobs (134k+)
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  AI Recommendations
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Market Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: System & Architecture */}
          <div className="space-y-3">
            <h4 className="text-2xs font-bold uppercase tracking-wider text-dark-900 dark:text-white">
              Architecture
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  About the System
                </Link>
              </li>
              <li>
                <a 
                  href="http://127.0.0.1:8000/docs" 
                  target="_blank" 
                  rel="noreferrer"
                  className="hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 transition-colors"
                >
                  Interactive API Docs <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <span className="text-slate-400 dark:text-slate-500">TF-IDF + Cosine Similarity</span>
              </li>
              <li>
                <span className="text-slate-400 dark:text-slate-500">Role-Specific Gap Roadmaps</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-surface-200 dark:border-dark-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-2xs text-slate-500 dark:text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} CareerMatch AI. Enterprise Intelligent Job Recommendation System. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-dark-900 dark:hover:text-white transition-colors">Documentation</Link>
            <span>•</span>
            <Link to="/settings" className="hover:text-dark-900 dark:hover:text-white transition-colors">Privacy</Link>
            <span>•</span>
            <Link to="/about" className="hover:text-dark-900 dark:hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
