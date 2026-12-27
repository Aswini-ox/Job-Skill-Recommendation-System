import React, { useState, useEffect } from 'react';
import { Search, Briefcase, MapPin, ChevronLeft, ChevronRight, Filter, RefreshCw, Code2 } from 'lucide-react';
import JobCard from '../components/JobCard';
import JobDetailModal from '../components/JobDetailModal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { getJobs } from '../services/api';
import { JobCardSkeleton, EmptyState, ErrorState } from '../components/ui';
import { useSavedJobs } from '../hooks/useSavedJobs';
import { useAuth } from '../context/AuthContext';

export default function JobsExplorerPage() {
  const { user, isAuthenticated } = useAuth();
  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [industry, setIndustry] = useState('All');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [workType, setWorkType] = useState('All');
  const [location, setLocation] = useState('');
  const [minMatch, setMinMatch] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(24);

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const { isSaved, toggleSave, savedCount } = useSavedJobs();

  const loadJobs = async (p = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      // Combine query and skillFilter if provided
      let combinedQuery = query.trim();
      if (skillFilter.trim()) {
        combinedQuery = combinedQuery ? `${combinedQuery} ${skillFilter.trim()}` : skillFilter.trim();
      }

      const candidateSkills = (isAuthenticated && user?.skills && user.skills.length > 0)
        ? user.skills.join(',')
        : null;
      const candidateRole = (isAuthenticated && user?.role) ? user.role : null;
      const candidateExperience = (isAuthenticated && user?.experienceLevel) ? user.experienceLevel : null;

      const res = await getJobs({
        q: combinedQuery || null,
        industry: industry === 'All' ? null : industry,
        experience_level: experienceLevel === 'All' ? null : experienceLevel,
        work_type: workType === 'All' ? null : workType,
        location: location.trim() || null,
        page: p,
        page_size: pageSize,
        candidate_skills: candidateSkills,
        candidate_role: candidateRole,
        candidate_experience: candidateExperience,
      });
      setData(res);
      setPage(p);
    } catch (err) {
      console.error('Failed to load jobs', err);
      setError('Unable to retrieve positions from the database. Please verify the backend service is active.');
    } finally {
      setIsLoading(false);
    }
  };

  const userSkillKey = (user?.skills || []).join(',');
  useEffect(() => {
    loadJobs(1);
  }, [industry, experienceLevel, workType, isAuthenticated, user?.email, user?.role, userSkillKey]);

  const handleSearchSubmit = (e) => { e.preventDefault();
    loadJobs(1); };

  const handleResetFilters = () => { setQuery('');
    setSkillFilter('');
    setIndustry('All');
    setExperienceLevel('All');
    setWorkType('All');
    setLocation('');
    setMinMatch('All');
    loadJobs(1); };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-up">
      { /* Search & Filter Hero Card */ }
      <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-surface-200 dark:border-dark-800 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-dark-900 dark:text-white tracking-tight flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                Live Tech Jobs Database
              </h1>
              <Badge variant="brand" size="sm">134,854 Indexed</Badge>
              {isAuthenticated && (
                <Badge variant="success" size="sm" dot>Candidate Profile Match Active</Badge>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Search by title, technical skills, keywords, company, and location with real-time indexing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
              Saved Jobs: <strong className="text-brand-600 dark:text-brand-400">{ savedCount }</strong>
            </span>
            <Button
              variant="ghost"
              size="xs"
              leftIcon={ RefreshCw }
              onClick={ handleResetFilters }
            >
              Reset Filters
            </Button>
          </div>
        </div>

        { /* Search Inputs Bar */ }
        <form onSubmit={ handleSearchSubmit } className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            { /* General Title / Keyword Input */ }
            <div className="sm:col-span-5">
              <Input
                placeholder="Job title, role, or keywords (e.g. Senior Backend Engineer)"
                value={ query }
                onChange={ (e) => setQuery(e.target.value) }
                leftIcon={ Search }
              />
            </div>

            { /* Skill Search Input */ }
            <div className="sm:col-span-3">
              <Input
                placeholder="Skills (e.g. Python, AWS, React)"
                value={ skillFilter }
                onChange={ (e) => setSkillFilter(e.target.value) }
                leftIcon={ Code2 }
              />
            </div>

            { /* Location Search Input */ }
            <div className="sm:col-span-3">
              <Input
                placeholder="Location (e.g. New York, Remote)"
                value={ location }
                onChange={ (e) => setLocation(e.target.value) }
                leftIcon={ MapPin }
              />
            </div>

            { /* Submit Button */ }
            <div className="sm:col-span-1">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full h-[38px]"
                isLoading={ isLoading }
              >
                Go
              </Button>
            </div>
          </div>

          { /* Faceted Dropdowns Filter Bar */ }
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-surface-200/80 dark:border-dark-800">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Industry / Domain
              </label>
              <select
                value={ industry }
                onChange={ (e) => setIndustry(e.target.value) }
                className="select-base py-2"
              >
                <option value="All">All Domains</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="QA & Testing">QA & Testing</option>
                <option value="Frontend Development">Frontend Development</option>
                <option value="Backend Development">Backend Development</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Experience Level
              </label>
              <select
                value={ experienceLevel }
                onChange={ (e) => setExperienceLevel(e.target.value) }
                className="select-base py-2"
              >
                <option value="All">All Levels</option>
                <option value="Entry">Entry Level (0-2 yrs)</option>
                <option value="Mid">Mid Level (3-5 yrs)</option>
                <option value="Senior">Senior Level (5+ yrs)</option>
                <option value="Executive">Executive / Lead</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Work Modality
              </label>
              <select
                value={ workType }
                onChange={ (e) => setWorkType(e.target.value) }
                className="select-base py-2"
              >
                <option value="All">All Modalities</option>
                <option value="Remote">Remote Only</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Relevance / Sort
              </label>
              <select
                value={ minMatch }
                onChange={ (e) => setMinMatch(e.target.value) }
                className="select-base py-2"
              >
                <option value="All">Best Match</option>
                <option value="recent">Recently Added</option>
                <option value="popular">High Demand</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      { /* Active Results Summary */ }
      { data && (
        <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Showing <strong className="text-dark-900 dark:text-white">{data.items?.length || 0 }</strong> of <strong className="text-dark-900 dark:text-white">{ (data.total || 0).toLocaleString() }</strong> open positions
          </div>
          <div className="flex items-center gap-2 text-2xs">
            <span>Page { data.page } of { data.total_pages }</span>
          </div>
        </div>
      )}

      { /* Results Grid */ }
      { isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <JobCardSkeleton key={i } />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Something went wrong."
          message={ error }
          actionLabel="Try Again"
          onRetry={ () => loadJobs(page) }
        />
      ) : data?.items && data.items.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(isAuthenticated && minMatch === 'All'
              ? [...data.items].sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
              : data.items
            ).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelect={(selected) => setSelectedJob(selected)}
                isSaved={isSaved(job.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>

          { /* Pagination Controls */ }
          { data.total_pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={ChevronLeft }
                disabled={ page <= 1 }
                onClick={ () => loadJobs(page - 1) }
              >
                Previous
              </Button>
              <span className="px-4 py-1.5 rounded-xl bg-surface-100 dark:bg-dark-800 text-xs font-bold text-dark-900 dark:text-white">
                { page } / { data.total_pages }
              </span>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={ ChevronRight }
                disabled={ page >= data.total_pages }
                onClick={ () => loadJobs(page + 1) }
              >
                Next
              </Button>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title="No matching jobs found."
          description="Try changing your search criteria."
          actionLabel="Clear Filters"
          onAction={ handleResetFilters }
        />
      )}

      { /* Detail Modal */ }
      { selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          isSaved={isSaved(selectedJob?.id)}
          onToggleSave={toggleSave}
        />
      )}
    </div>
  );
}
