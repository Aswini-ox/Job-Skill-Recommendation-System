import React, { useState, useEffect } from 'react';
import { Sparkles, Briefcase, MapPin, Building2, GraduationCap, Clock, CheckCircle2, Circle, Bookmark, RefreshCw, Filter, ExternalLink } from 'lucide-react';
import SkillSelector from '../components/SkillSelector';
import WeightsCustomizer from '../components/WeightsCustomizer';
import JobDetailModal from '../components/JobDetailModal';
import CareerRoadmapCard from '../components/CareerRoadmapCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import JobCard from '../components/JobCard';
import { ProgressRing } from '../components/ui/ProgressIndicator';
import { JobCardSkeleton, EmptyState, ErrorState } from '../components/ui';
import { getRecommendations } from '../services/api';
import { useSavedJobs } from '../hooks/useSavedJobs';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';

/**
 * Phase 11 - AI Recommendations Page (/recommendations)
 * Displays:
 * - Match percentage
 * - Matching skills (✓)
 * - Missing skills / Skills to improve (○)
 * - Experience match
 * - Education match
 * - Location match
 * - Recommendation explanation
 * - Actions: [View Job] [Save Job]
 * Real recommendation API integration.
 */
export default function RecommendationsPage() { const { user } = useAuth();
  const { isSaved, toggleSave } = useSavedJobs();
  const { addToast } = useToast();

  const [skills, setSkills] = useState(
    user?.skills && user.skills.length > 0
      ? user.skills
      : ['Python', 'SQL', 'Docker', 'AWS', 'FastAPI']
  );
  const [targetRole, setTargetRole] = useState(user?.role || 'Python Backend Engineer');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || 'Senior');
  const [workType, setWorkType] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [minScoreFilter, setMinScoreFilter] = useState(0);

  const [weights, setWeights] = useState({ tfidf: 0.40, skill: 0.35, title: 0.15, preference: 0.10 });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [error, setError] = useState(null);

  const fetchRecommendations = async (customSkills = skills, customRole = targetRole) => { if (customSkills.length === 0 && !customRole) {
      setError('Please select at least one skill or specify a target role.');
      return; }

    setIsLoading(true);
    setError(null);

    try { const data = await getRecommendations({
        skills: customSkills, experience_level: experienceLevel === 'Senior' ? 'Senior' : 'Mid', target_role: customRole, preferred_work_type: workType === 'All' ? null : workType, location_filter: locationFilter.trim() || null, top_n: 24, weights });
      setResult(data);
    } catch (err) { console.error(err);
      setError('Failed to compute recommendations. Please ensure backend server is operational.'); } finally { setIsLoading(false); }
  };

  // Auto-fetch on initial page load using candidate profile
  useEffect(() => { fetchRecommendations(); }, []);

  const displayedJobs = result?.recommendations
    ? result.recommendations.filter(r => (r.match_score || 0) >= minScoreFilter)
    : [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-fade-up">
      { /* Header Banner */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-dark-900 dark:text-white tracking-tight">
                AI Precision Recommendations
              </h1>
              <Badge variant="accent" size="sm">TF-IDF Cosine Distance</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Real-time multi-dimensional scoring comparing your candidate skill vector against 134,854 verified postings with transparent fit telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              leftIcon={ RefreshCw }
              isLoading={ isLoading }
              onClick={ () => fetchRecommendations() }
              className="font-bold text-xs shadow-md shadow-brand-500/20"
            >
              Recompute Matches
            </Button>
          </div>
        </div>
      </div>

      { error && (
        <ErrorState
          title="Something went wrong."
          message={error }
          actionLabel="Try Again"
          onRetry={ () => fetchRecommendations() }
        />
      )}

      { /* Main Grid: Controls vs Results */ }
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        { /* Left Tuning Column: 4 Cols */ }
        <div className="lg:col-span-4 space-y-6">
          { /* Target Role & Modality Form */ }
          <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5 text-brand-500" />
              <span>Target Role & Filters</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-2xs font-bold text-slate-600 dark:text-slate-300 uppercase block mb-1">
                  Target Role Title
                </label>
                <input
                  type="text"
                  value={ targetRole }
                  onChange={ (e) => setTargetRole(e.target.value) }
                  placeholder="e.g. Python Backend Engineer"
                  className="input-base"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-2xs font-bold text-slate-600 dark:text-slate-300 uppercase block mb-1">
                    Experience Level
                  </label>
                  <select
                    value={ experienceLevel }
                    onChange={ (e) => setExperienceLevel(e.target.value) }
                    className="select-base"
                  >
                    <option value="Entry">Entry Level</option>
                    <option value="Mid">Mid Level</option>
                    <option value="Senior">Senior Level</option>
                  </select>
                </div>

                <div>
                  <label className="text-2xs font-bold text-slate-600 dark:text-slate-300 uppercase block mb-1">
                    Work Modality
                  </label>
                  <select
                    value={ workType }
                    onChange={ (e) => setWorkType(e.target.value) }
                    className="select-base"
                  >
                    <option value="All">All Modalities</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Full-time">Full-Time</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-2xs font-bold text-slate-600 dark:text-slate-300 uppercase block mb-1">
                  Location Keyword
                </label>
                <input
                  type="text"
                  value={ locationFilter }
                  onChange={ (e) => setLocationFilter(e.target.value) }
                  placeholder="e.g. San Francisco or Remote"
                  className="input-base"
                />
              </div>
            </div>
          </div>

          { /* Interactive Skills Selector */ }
          <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Candidate Skills ({ skills.length })
            </h3>
            <SkillSelector selectedSkills={ skills } onChange={ setSkills } />
          </div>

          { /* Weights Customizer */ }
          <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
            <WeightsCustomizer weights={ weights } onChange={ setWeights } />
          </div>
        </div>

        { /* Right Recommendations Column: 8 Cols */ }
        <div className="lg:col-span-8 space-y-6">
          { /* Roadmap Card if available */ }
          { result?.roadmap && (
            <CareerRoadmapCard roadmap={result.roadmap } />
          )}

          { /* Threshold Filter Bar */ }
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-surface-0 dark:bg-dark-900 border border-surface-200 dark:border-dark-800">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span className="text-xs font-bold text-dark-900 dark:text-white">
                Filter by Match Fit:
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              { [
                { label: 'All Fits', val: 0 },
                { label: '60%+ Match', val: 60 },
                { label: '75%+ Strong', val: 75 },
                { label: '85%+ High Fit', val: 85 },
              ].map(tab => (
                <button
                  key={ tab.val }
                  type="button"
                  onClick={ () => setMinScoreFilter(tab.val) }
                  className={ `px-3 py-1 rounded-xl text-2xs font-bold transition-all cursor-pointer ${
                    minScoreFilter === tab.val
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-surface-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:bg-surface-200' }`}
                >
                  { tab.label }
                </button>
              ))}
            </div>
          </div>

          { /* Results Listing */ }
          { isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
            </div>
          ) : displayedJobs.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold text-dark-900 dark:text-white">
                  Showing {displayedJobs.length} Ranked Recommendations
                </span>
                <span>
                  Query Latency: { result?.execution_time_ms ? `${result.execution_time_ms.toFixed(1)}ms` : '< 20ms'}
                </span>
              </div>

              { /* Standardized Unified Job Cards */ }
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                { displayedJobs.map((job, idx) => (
                  <JobCard
                    key={job.id || job.job_id || idx}
                    job={{
                      ...job,
                      id: job.id || job.job_id,
                      rank: job.rank || idx + 1,
                    }}
                    onSelect={(j) => setSelectedJob(j)}
                    isSaved={isSaved(job.id || job.job_id)}
                    onToggleSave={toggleSave}
                  />
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              title="No matching jobs found."
              description="Try changing your search criteria."
              actionLabel="Clear Filters"
              onAction={ () => {
                setMinScoreFilter(0);
                fetchRecommendations(); }}
            />
          )}
        </div>
      </div>

      { /* Job Details Modal */ }
      { selectedJob && (
        <JobDetailModal
          job={selectedJob }
          isOpen={ Boolean(selectedJob) }
          onClose={ () => setSelectedJob(null) }
          isSaved={ isSaved(selectedJob.id || selectedJob.job_id || selectedJob.title) }
          onToggleSave={ toggleSave }
        />
      )}
    </div>
  );
}
