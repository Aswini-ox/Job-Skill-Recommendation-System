import React from 'react';
import Modal from './ui/Modal';
import { Database, Cpu, Target, Zap } from 'lucide-react';

export default function AboutModal({ isOpen, onClose }) { return (
    <Modal
      isOpen={isOpen }
      onClose={ onClose }
      title="About CareerMatch AI"
      description="Enterprise Job Matching & Skill Gap Recommendation Architecture"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6 text-xs text-slate-600 dark:text-slate-300">
        { /* Intro */ }
        <p className="leading-relaxed text-slate-700 dark:text-slate-200 text-sm">
          <strong>CareerMatch AI</strong> is an end-to-end intelligent career matching engine developed to bridge the gap between technical job seekers and industry demand. Powered by machine learning, semantic parsing, and heuristic skill graphs, it analyzes candidate profiles and generates precision-ranked job recommendations.
        </p>

        { /* Pillars Grid */ }
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-1.5">
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-xs">
              <Database className="w-4 h-4" /> 134,854 Tech Jobs
            </div>
            <p className="text-2xs text-slate-500 dark:text-slate-400 leading-normal">
              Aggregated from authentic industry job posts, normalized for experience levels, work modalities (Remote/Hybrid), and verified technical taxonomies.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-1.5">
            <div className="flex items-center gap-2 text-accent-600 dark:text-accent-400 font-bold text-xs">
              <Cpu className="w-4 h-4" /> Hybrid Matching Algorithm
            </div>
            <p className="text-2xs text-slate-500 dark:text-slate-400 leading-normal">
              Combines TF-IDF cosine similarity, weighted Jaccard skill overlap, title matching, and preference weighting for explainable match scores.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-1.5">
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-xs">
              <Target className="w-4 h-4" /> Priority Skill Gap Roadmaps
            </div>
            <p className="text-2xs text-slate-500 dark:text-slate-400 leading-normal">
              Identifies High, Medium, and Nice-to-have missing competencies for target roles, complete with structured 30-60-90 day learning roadmaps.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
              <Zap className="w-4 h-4" /> Sub-50ms Inference
            </div>
            <p className="text-2xs text-slate-500 dark:text-slate-400 leading-normal">
              Optimized in-memory sparse matrices and vector caching in FastAPI provide instant personalized search and recommendations.
            </p>
          </div>
        </div>

        { /* Tech Stack List */ }
        <div className="pt-2 border-t border-surface-200 dark:border-dark-800 space-y-2">
          <h4 className="font-bold text-dark-900 dark:text-white uppercase tracking-wider text-2xs">
            Core Technology Stack
          </h4>
          <div className="flex flex-wrap gap-1.5">
            { ['FastAPI', 'Python 3.14.3', 'Scikit-Learn', 'React 18', 'Vite 7', 'Tailwind CSS 3.4', 'SQLite / PyArrow', 'PyPDF & Docx', 'Recharts'].map((tech) => (
              <span key={tech } className="px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-dark-800 font-semibold text-2xs text-slate-700 dark:text-slate-300 border border-surface-200 dark:border-dark-700">
                { tech }
              </span>
            ))}
          </div>
        </div>

        { /* Footer close */ }
        <div className="pt-3 flex justify-end">
          <button
            onClick={ onClose }
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs transition-colors"
          >
            Close Overview
          </button>
        </div>
      </div>
    </Modal>
  );
}
