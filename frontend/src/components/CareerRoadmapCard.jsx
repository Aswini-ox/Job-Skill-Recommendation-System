import React from 'react';
import { Compass, Target } from 'lucide-react';

export default function CareerRoadmapCard({ roadmap, targetRole }) { if (!roadmap || roadmap.length === 0) return null;

  return (
    <div className="card p-6 border-brand-200 dark:border-brand-900/60 bg-gradient-to-br from-brand-50/40 via-surface-0 to-accent-50/30 dark:from-brand-950/30 dark:via-dark-900 dark:to-accent-950/20 shadow-md">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-600 dark:bg-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/25">
            <Compass className="w-5 h-5 animate-pulse-subtle" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-dark-900 dark:text-white tracking-tight">
              Personalized Career Learning Pathway
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Strategic upskilling pathway for <span className="font-bold text-brand-600 dark:text-brand-400">{targetRole || 'Target Tech' }</span> roles
            </p>
          </div>
        </div>
      </div>

      { /* Timeline Steps */ }
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-brand-200 dark:before:bg-brand-900">
        { roadmap.map((phase, idx) => (
          <div key={phase.phase } className="relative group">
            { /* Dot */ }
            <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-surface-0 dark:bg-dark-900 border-2 border-brand-600 dark:border-brand-400 flex items-center justify-center text-brand-600 dark:text-brand-400 shadow-sm">
              <span className="text-2xs font-extrabold">{ idx + 1 }</span>
            </div>

            <div className="bg-surface-0 dark:bg-dark-850 p-4 rounded-2xl border border-surface-200/80 dark:border-dark-750 shadow-xs hover:border-brand-300 dark:hover:border-brand-700 transition">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-brand-700 dark:text-brand-300">{ phase.phase }</span>
                <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 dark:border dark:border-brand-800 text-2xs font-bold">
                  { idx === 0 ? 'High ROI Foundation' : idx === 1 ? 'Intermediate Specialization' : 'Production & Tooling' }
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3 font-medium">
                { phase.description }
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1">Skills:</span>
                { phase.skills.map((s) => (
                  <span key={s } className="px-2.5 py-1 rounded-xl bg-surface-100 dark:bg-dark-800 border border-surface-200 dark:border-dark-700 text-dark-900 dark:text-slate-200 text-2xs font-bold">
                    { s }
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
