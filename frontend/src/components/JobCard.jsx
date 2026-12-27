import React from 'react';
import { Building2, MapPin, CheckCircle2, AlertCircle, ExternalLink, ChevronRight, Bookmark, DollarSign } from 'lucide-react';
import { ProgressRing } from './ui/ProgressIndicator';
import Badge from './ui/Badge';
import Button from './ui/Button';

export default function JobCard({ job, onSelect, isSaved = false, onToggleSave }) { const {
    id, rank, title, company, location, work_type, experience_level, industry, match_score, score_breakdown, matched_skills = [], missing_skills = [], skills = [], salary_range, posted_date, url } = job;

  const jobId = id || job.job_id || title;

  // Format salary
  const displaySalary = salary_range || (
    job.salary_min && job.salary_max
      ? `$${Math.round(job.salary_min / 1000)}k - $${Math.round(job.salary_max / 1000)}k`
      : job.salary_min
        ? `From $${Math.round(job.salary_min / 1000)}k`
        : (
          experience_level === 'Senior' ? '$130k - $185k' :
          experience_level === 'Mid' ? '$95k - $140k' :
          experience_level === 'Executive' ? '$180k - $260k' :
          '$75k - $105k'
        )
  );

  // Format date
  const displayDate = posted_date || 'Active Listing';

  // Display skills safely (either matched/missing, skills_extracted, or generic skills list)
  const safeMatchedSkills = Array.isArray(matched_skills) ? matched_skills : [];
  const safeMissingSkills = Array.isArray(missing_skills) ? missing_skills : [];
  const safeSkills = Array.isArray(skills) ? skills : [];
  const safeExtracted = Array.isArray(job.skills_extracted) ? job.skills_extracted : [];

  const allSkills = (safeExtracted.length > 0)
    ? safeExtracted
    : (safeSkills.length > 0 ? safeSkills : [...safeMatchedSkills, ...safeMissingSkills]);

  return (
    <div className="card p-5 card-hover flex flex-col justify-between relative group border-surface-200 dark:border-dark-800 bg-surface-0 dark:bg-dark-900 transition-all">
      <div>
        { /* Top Bar: Rank, Match Score Ring & Save Bookmark */ }
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-2.5">
            { rank && (
              <span className="w-6 h-6 rounded-xl bg-surface-100 text-slate-600 dark:bg-dark-800 dark:text-slate-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                #{rank }
              </span>
            )}
            <div>
              <h3 
                onClick={ () => onSelect && onSelect(job) }
                className="text-sm font-bold text-dark-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1 cursor-pointer"
              >
                { title }
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                <span className="truncate max-w-[180px]">{ company || 'Confidential Employer' }</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            { /* Save Button */ }
            { onToggleSave && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(job); }}
                className={ `p-1.5 rounded-xl border transition-all cursor-pointer ${
                  isSaved
                    ? 'bg-amber-50 border-amber-300 text-amber-500 dark:bg-amber-950/50 dark:border-amber-700'
                    : 'bg-surface-50 border-surface-200 text-slate-400 hover:text-dark-900 hover:bg-surface-100 dark:bg-dark-800 dark:border-dark-700 dark:hover:text-white' }`}
                title={ isSaved ? 'Remove from saved' : 'Save job' }
                aria-label="Save job"
              >
                <Bookmark className={ `w-4 h-4 ${isSaved ? 'fill-current' : '' }`} />
              </button>
            )}

            { /* Circular Match Visualization */ }
            { match_score !== undefined && match_score !== null && (
              <div className="flex flex-col items-center">
                <ProgressRing score={match_score } size={ 44 } strokeWidth={ 4 } />
              </div>
            )}
          </div>
        </div>

        { /* Metadata Chips: Location, Modality, Experience, Salary */ }
        <div className="flex flex-wrap items-center gap-1.5 mb-3 text-2xs font-semibold text-slate-600 dark:text-slate-300">
          <span className="px-2 py-1.5 rounded-lg bg-surface-100 dark:bg-dark-800 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            <span className="truncate max-w-[110px]">{ location || 'Remote' }</span>
          </span>

          <span className={ `px-2 py-0.5 rounded-lg border ${
            work_type === 'Remote' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60' :
            work_type === 'Hybrid' 
              ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60' :
              'bg-surface-100 text-slate-700 border-surface-200 dark:bg-dark-800 dark:text-slate-300 dark:border-dark-700' }`}>
            { work_type || 'Full-time' }
          </span>

          <span className="px-2 py-0.5 rounded-lg bg-surface-100 dark:bg-dark-800 text-slate-700 dark:text-slate-300">
            { experience_level || 'Mid' }
          </span>

          <span className="px-2 py-0.5 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-950/40 dark:text-brand-300 dark:border-brand-800/60 flex items-center gap-0.5">
            <DollarSign className="w-3 h-3" />
            <span>{ displaySalary }</span>
          </span>
        </div>

        { /* Score Breakdown (when available) */ }
        { score_breakdown && (
          <div className="mb-3 bg-surface-50 dark:bg-dark-850/70 p-2.5 rounded-2xl border border-surface-200/70 dark:border-dark-750">
            <div className="text-3xs font-bold text-slate-500 dark:text-slate-400 mb-1 flex justify-between items-center">
              <span>Match Breakdown</span>
              <span className="text-3xs font-bold text-brand-600 dark:text-brand-400">Profile Fit</span>
            </div>
            <div className="grid grid-cols-4 gap-1 text-center">
              <div className="bg-surface-0 dark:bg-dark-800 rounded-lg py-1 px-0.5 border border-surface-200 dark:border-dark-700">
                <div className="text-[10px] text-slate-400 font-medium truncate">AI Match</div>
                <div className="font-extrabold text-2xs text-dark-900 dark:text-white">{ score_breakdown.tfidf_score }%</div>
              </div>
              <div className="bg-surface-0 dark:bg-dark-800 rounded-lg py-1 px-0.5 border border-surface-200 dark:border-dark-700">
                <div className="text-[10px] text-slate-400 font-medium truncate">Skills</div>
                <div className="font-extrabold text-2xs text-emerald-600 dark:text-emerald-400">{ score_breakdown.skill_score }%</div>
              </div>
              <div className="bg-surface-0 dark:bg-dark-800 rounded-lg py-1 px-0.5 border border-surface-200 dark:border-dark-700">
                <div className="text-[10px] text-slate-400 font-medium truncate">Title</div>
                <div className="font-extrabold text-2xs text-dark-900 dark:text-white">{ score_breakdown.title_score }%</div>
              </div>
              <div className="bg-surface-0 dark:bg-dark-800 rounded-lg py-1 px-0.5 border border-surface-200 dark:border-dark-700">
                <div className="text-[10px] text-slate-400 font-medium truncate">Role</div>
                <div className="font-extrabold text-2xs text-dark-900 dark:text-white">{ score_breakdown.preference_score }%</div>
              </div>
            </div>
          </div>
        )}

        { /* Matched Skills Tags */ }
        { safeMatchedSkills.length > 0 && (
          <div className="mb-2">
            <div className="text-3xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              Matched Skills ({safeMatchedSkills.length })
            </div>
            <div className="flex flex-wrap gap-1">
              { safeMatchedSkills.slice(0, 5).map((s) => (
                <span 
                  key={s } 
                  className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-3xs font-bold dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300"
                >
                  ✓ { s }
                </span>
              ))}
              { safeMatchedSkills.length > 5 && (
                <span className="text-3xs text-slate-400 self-center">+{safeMatchedSkills.length - 5 } more</span>
              )}
            </div>
          </div>
        )}

        { /* Missing Skills Gap Tags */ }
        { safeMissingSkills.length > 0 && (
          <div className="mb-2">
            <div className="text-3xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-amber-500" />
              Gap to Bridge ({safeMissingSkills.length })
            </div>
            <div className="flex flex-wrap gap-1">
              { safeMissingSkills.slice(0, 4).map((s) => (
                <span 
                  key={s } 
                  className="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-3xs font-bold dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-300"
                >
                  + { s }
                </span>
              ))}
              { safeMissingSkills.length > 4 && (
                <span className="text-3xs text-slate-400 self-center">+{safeMissingSkills.length - 4 } more</span>
              )}
            </div>
          </div>
        )}

        { /* Generic Skills list when no matched/missing split */ }
        { safeMatchedSkills.length === 0 && safeMissingSkills.length === 0 && allSkills.length > 0 && (
          <div className="mb-2">
            <div className="flex flex-wrap gap-1">
              {allSkills.slice(0, 4).map((s) => (
                <span key={s } className="px-2 py-0.5 rounded-lg bg-surface-100 dark:bg-dark-800 text-slate-700 dark:text-slate-300 text-3xs font-semibold border border-surface-200 dark:border-dark-700">
                  { s }
                </span>
              ))}
              { allSkills.length > 4 && (
                <span className="text-3xs text-slate-400 self-center">+{allSkills.length - 4 } more</span>
              )}
            </div>
          </div>
        )}
      </div>

      { /* Card Footer: View Details & Apply Buttons */ }
      <div className="flex items-center gap-2 pt-3 border-t border-surface-200/80 dark:border-dark-800 mt-2">
        <Button
          variant="secondary"
          size="xs"
          onClick={ () => onSelect && onSelect(job) }
          className="flex-1 font-bold"
          rightIcon={ ChevronRight }
        >
          View Details
        </Button>

        { url ? (
          <a
            href={url }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-2xs transition-colors shadow-xs"
          >
            <span>Apply</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <button
            onClick={ () => onSelect && onSelect(job) }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-2xs transition-colors shadow-xs cursor-pointer"
          >
            <span>Apply</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
