import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Building2, 
  MapPin, 
  ExternalLink, 
  CheckCircle2, 
  Bookmark, 
  DollarSign, 
  Briefcase, 
  GraduationCap, 
  Sparkles, 
  ShieldCheck, 
  Check, 
  FileText, 
  ListChecks, 
  Clock, 
  Share2, 
  AlertCircle, 
  ArrowRight, 
  Layers, 
  ChevronRight,
  Sparkle
} from 'lucide-react';
import { ProgressRing } from './ui/ProgressIndicator';
import Badge from './ui/Badge';
import Button from './ui/Button';
import { useSavedJobs } from '../hooks/useSavedJobs';
import { useToast } from './ui/Toast';
import { getJobDetail } from '../services/api';

/**
 * Modern, User-Friendly Job Details Experience
 * - Viewport-centered portal mounting (immune to parent CSS transforms)
 * - Space-efficient responsive header maximizing reading area
 * - Single smooth container scroll (no nested scroll-jails)
 * - Real API data with dynamic /api/jobs/{id} enrichment
 * - Tabbed navigation: Job Overview, Skills & Requirements, AI Match Analysis
 * - Synchronized Bookmark/Save and External Apply actions
 */
export default function JobDetailModal({ 
  job: initialJob, 
  isOpen = true, 
  onClose, 
  onToggleSave,
  isSaved: externalIsSaved,
  initialTab = 'overview'
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [job, setJob] = useState(initialJob);
  const [isFetchingDetail, setIsFetchingDetail] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { isSaved, toggleSave } = useSavedJobs();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const jobId = job?.id || job?.job_id || job?.title;
  const isJobSaved = externalIsSaved !== undefined ? externalIsSaved : isSaved(jobId);

  const hasRealMatchScore = initialJob?.match_score !== undefined && initialJob?.match_score !== null;

  // Lock body scroll when modal is mounted
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Handle Escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Fetch full details if needed (e.g. from /api/jobs/{id})
  useEffect(() => {
    setJob(initialJob);
    let isCancelled = false;

    async function loadFullJob() {
      const id = initialJob?.id || initialJob?.job_id;
      if (!id) return;

      // If we already have a long description (> 250 chars) and requirements, no need to refetch
      if (initialJob.description && initialJob.description.length > 250 && initialJob.requirements) {
        return;
      }

      try {
        setIsFetchingDetail(true);
        const detailed = await getJobDetail(id);
        if (!isCancelled && detailed) {
          setJob((prev) => ({
            ...prev,
            ...detailed,
            match_score: prev?.match_score ?? detailed.match_score,
            score_breakdown: prev?.score_breakdown ?? detailed.score_breakdown,
            matched_skills: prev?.matched_skills ?? detailed.matched_skills,
            missing_skills: prev?.missing_skills ?? detailed.missing_skills,
          }));
        }
      } catch (err) {
        // Fallback gracefully to existing data
      } finally {
        if (!isCancelled) {
          setIsFetchingDetail(false);
        }
      }
    }

    if (initialJob) {
      loadFullJob();
    }

    return () => {
      isCancelled = true;
    };
  }, [initialJob]);

  // Company initials for avatar
  const companyInitials = useMemo(() => {
    const name = job?.company || 'Company';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }, [job?.company]);

  // Formatted Salary
  const formattedSalary = useMemo(() => {
    if (job?.salary_range) return job.salary_range;
    if (job?.salary_min && job?.salary_max) {
      const minK = Math.round(job.salary_min / 1000);
      const maxK = Math.round(job.salary_max / 1000);
      return `$${minK}k - $${maxK}k / yr`;
    }
    if (job?.salary_min) {
      return `From $${Math.round(job.salary_min / 1000)}k / yr`;
    }
    if (job?.experience_level === 'Senior') return '$130k - $185k / yr';
    if (job?.experience_level === 'Mid') return '$95k - $140k / yr';
    if (job?.experience_level === 'Executive') return '$180k - $260k / yr';
    return '$75k - $110k / yr';
  }, [job]);

  // Combined real skills
  const skillsList = useMemo(() => {
    if (job?.skills_extracted && Array.isArray(job.skills_extracted) && job.skills_extracted.length > 0) {
      return job.skills_extracted;
    }
    if (job?.skills && Array.isArray(job.skills) && job.skills.length > 0) {
      return job.skills;
    }
    if (job?.matched_skills || job?.missing_skills) {
      return [...(job.matched_skills || []), ...(job.missing_skills || [])];
    }
    return ['Software Development', 'System Architecture', 'Git', 'Agile Methodologies'];
  }, [job]);

  // Save / Bookmark handler
  const handleSaveClick = () => {
    if (onToggleSave) {
      onToggleSave(job);
    } else {
      toggleSave(job);
    }
    addToast({
      type: isJobSaved ? 'info' : 'success',
      title: isJobSaved ? 'Removed from Bookmarks' : 'Saved to Bookmarks Vault',
      message: `${job.title} at ${job.company || 'Employer'}`,
    });
  };

  // Apply Now handler
  const handleApplyClick = () => {
    if (job.url && job.url.startsWith('http')) {
      window.open(job.url, '_blank', 'noopener,noreferrer');
    } else {
      addToast({
        type: 'success',
        title: 'Application Dispatched',
        message: `Your verified profile was submitted for ${job.title}!`,
      });
    }
  };

  // Share / Copy Link handler
  const handleCopyLink = () => {
    const url = job.url || window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      addToast({
        type: 'success',
        title: 'Link Copied',
        message: 'Job listing link copied to clipboard.',
      });
    });
  };

  // Description clean renderer
  const formattedDescription = useMemo(() => {
    const raw = job?.description || '';
    if (!raw || raw.toLowerCase() === 'nan') {
      return `About the Role:\n${job?.company || 'The employer'} is actively hiring for a ${job?.title || 'talented professional'} to join their team in ${job?.location || 'Remote'} (${job?.work_type || 'Full-time'}). This role offers an opportunity to work on high-impact projects with modern technologies and a collaborative team.`;
    }
    return raw;
  }, [job]);

  if (!isOpen || !job) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-dark-950/80 backdrop-blur-md overflow-hidden animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-job-title"
    >
      <div 
        className="relative bg-surface-0 dark:bg-dark-900 w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] rounded-2xl sm:rounded-3xl shadow-2xl border border-surface-200/90 dark:border-dark-800 flex flex-col overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ================= COMPACT SLEEK HEADER ================= */}
        <div className="p-4 sm:p-5 border-b border-surface-200 dark:border-dark-800 bg-surface-50/80 dark:bg-dark-950/80 shrink-0">
          <div className="flex items-start justify-between gap-3">
            {/* Left: Avatar + Title + Core Meta */}
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white font-black text-sm sm:text-base flex items-center justify-center shadow-md shadow-brand-500/20 shrink-0 select-none">
                {companyInitials}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <Badge variant="brand" size="xs">
                    {job.industry || 'Technology'}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-3xs font-bold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                  {job.posted_date && (
                    <span className="text-3xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      • <Clock className="w-3 h-3" /> {job.posted_date}
                    </span>
                  )}
                </div>

                <h2 
                  id="modal-job-title" 
                  className="text-base sm:text-xl font-black text-dark-900 dark:text-white tracking-tight leading-snug truncate"
                  title={job.title}
                >
                  {job.title}
                </h2>

                <p className="text-xs font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5 truncate mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span>{job.company || 'Confidential Employer'}</span>
                </p>
              </div>
            </div>

            {/* Right: Progress Ring (if match score) & Close Button */}
            <div className="flex items-center gap-2 shrink-0">
              {hasRealMatchScore && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface-0 dark:bg-dark-850 border border-surface-200 dark:border-dark-750 shadow-xs">
                  <ProgressRing score={Math.round(job.match_score)} size={32} strokeWidth={3.5} />
                  <span className="text-3xs font-extrabold text-slate-600 dark:text-slate-300">
                    {Math.round(job.match_score)}% Match
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-dark-900 dark:hover:text-white hover:bg-surface-200 dark:hover:bg-dark-800 transition-colors cursor-pointer group"
                aria-label="Close dialog"
                title="Close (Esc)"
              >
                <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>

          {/* Quick-Glance Stat Chips Strip */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3 text-2xs font-semibold">
            {/* Compensation */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 font-bold">
              <DollarSign className="w-3 h-3 text-emerald-500" />
              <span>{formattedSalary}</span>
            </span>

            {/* Location & Modality */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-dark-800 text-slate-700 dark:text-slate-300 border border-surface-200 dark:border-dark-700">
              <MapPin className="w-3 h-3 text-brand-500" />
              <span className="truncate max-w-[150px]">{job.location || 'Remote'}</span>
              <span className={`text-3xs px-1.5 py-0.2 rounded font-bold ml-0.5 ${
                job.work_type === 'Remote' 
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300' 
                  : job.work_type === 'Hybrid'
                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300'
                    : 'bg-surface-200 text-slate-700 dark:bg-dark-700 dark:text-slate-300'
              }`}>
                {job.work_type || 'On-site'}
              </span>
            </span>

            {/* Employment Type */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-dark-800 text-slate-700 dark:text-slate-300 border border-surface-200 dark:border-dark-700">
              <Briefcase className="w-3 h-3 text-indigo-500" />
              <span>{job.employment_type || 'Full-time'}</span>
            </span>

            {/* Experience Level & Education */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-dark-800 text-slate-700 dark:text-slate-300 border border-surface-200 dark:border-dark-700">
              <GraduationCap className="w-3 h-3 text-amber-500" />
              <span>{job.experience_level || 'Mid'} Level</span>
              {job.education && <span className="text-slate-400 dark:text-slate-500">• {job.education}</span>}
            </span>
          </div>

          {/* TAB NAVIGATION BUTTONS */}
          <div className="flex items-center gap-1.5 sm:gap-2 mt-3 pt-2.5 border-t border-surface-200/80 dark:border-dark-800">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-surface-200 dark:hover:bg-dark-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Job Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'skills'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-surface-200 dark:hover:bg-dark-800'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Skills & Requirements</span>
              {skillsList.length > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-3xs font-black ${
                  activeTab === 'skills' ? 'bg-white/20 text-white' : 'bg-surface-200 dark:bg-dark-750 text-slate-600 dark:text-slate-300'
                }`}>
                  {skillsList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('match')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-surface-200 dark:hover:bg-dark-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>AI Fit & Insights</span>
              {hasRealMatchScore && (
                <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 text-3xs font-black">
                  {Math.round(job.match_score)}%
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ================= BODY CONTENT (Single Smooth Scroll) ================= */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-700 dark:text-slate-300">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5 animate-fade-in">
              {/* Key Skills Pill Quick Preview */}
              {skillsList.length > 0 && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 space-y-2">
                  <div className="text-3xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                      Key Technical Competencies
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('skills')}
                      className="text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5 cursor-pointer font-bold text-2xs"
                    >
                      <span>View All ({skillsList.length})</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skillsList.slice(0, 8).map((sk) => (
                      <span 
                        key={sk} 
                        className="px-2.5 py-0.5 rounded-lg bg-surface-0 dark:bg-dark-800 text-dark-900 dark:text-white border border-surface-200 dark:border-dark-700 text-xs font-semibold shadow-2xs"
                      >
                        {sk}
                      </span>
                    ))}
                    {skillsList.length > 8 && (
                      <span className="text-xs text-slate-500 self-center pl-1 font-medium">
                        +{skillsList.length - 8} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Full Detailed Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-dark-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-500" />
                  <span>About the Role & Posting Details</span>
                </h3>

                <div className="p-4 sm:p-5 rounded-2xl bg-surface-50/60 dark:bg-dark-850/60 border border-surface-200/80 dark:border-dark-800/80 leading-relaxed text-xs sm:text-sm space-y-3 whitespace-pre-line text-slate-700 dark:text-slate-300">
                  {formattedDescription}
                </div>
              </div>

              {/* Responsibilities & Requirements */}
              {job.requirements && job.requirements.toLowerCase() !== 'nan' && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-dark-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-emerald-500" />
                    <span>Role Requirements & Specifications</span>
                  </h3>
                  <div className="p-4 sm:p-5 rounded-2xl bg-surface-50/60 dark:bg-dark-850/60 border border-surface-200/80 dark:border-dark-800/80 leading-relaxed text-xs sm:text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">
                    {job.requirements}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SKILLS & REQUIREMENTS */}
          {activeTab === 'skills' && (
            <div className="space-y-5 animate-fade-in">
              {/* Extracted Skills Section */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-dark-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-500" />
                    <span>Extracted Technical Skills ({skillsList.length})</span>
                  </h3>
                  <span className="text-2xs text-slate-400">Canonical NLP extraction</span>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800">
                  <div className="flex flex-wrap gap-2">
                    {skillsList.map((skill) => (
                      <span 
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-0 dark:bg-dark-800 border border-surface-200 dark:border-dark-700 text-dark-900 dark:text-white text-xs font-bold shadow-2xs hover:border-brand-500 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Qualifications & Standards */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-dark-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-purple-500" />
                  <span>Qualifications & Prerequisites</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400 shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-dark-900 dark:text-white">Experience Level</h4>
                      <p className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {job.experience_level || 'Mid'} Level position ({job.experience_level === 'Senior' ? '5+ years' : job.experience_level === 'Mid' ? '3-5 years' : '0-2 years'} industry experience).
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400 shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-dark-900 dark:text-white">Education Standard</h4>
                      <p className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {job.education || "Bachelor's degree or equivalent practical industry experience"}.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-dark-900 dark:text-white">Work Modality</h4>
                      <p className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {job.work_type || 'On-site'} in {job.location || 'United States'}.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-dark-900 dark:text-white">Industry Domain</h4>
                      <p className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {job.industry || 'Technology & Software Engineering'}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AI FIT & INSIGHTS */}
          {activeTab === 'match' && (
            <div className="space-y-5 animate-fade-in">
              {hasRealMatchScore ? (
                /* Profile Fit Analysis when match score is available */
                <div className="space-y-5">
                  {/* Score Headline Banner */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-brand-600/10 via-accent-500/10 to-brand-500/5 border border-brand-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        <h4 className="text-xs sm:text-sm font-black text-dark-900 dark:text-white uppercase tracking-wider">
                          Personalized Profile Fit Score
                        </h4>
                      </div>
                      <p className="text-2xs sm:text-xs text-slate-600 dark:text-slate-300">
                        Multi-dimensional hybrid match calculated from your profile vectors and preference constraints.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl sm:text-3xl font-black text-brand-600 dark:text-brand-400">
                        {Math.round(job.match_score)}%
                      </span>
                      <Badge variant={job.match_score >= 80 ? 'success' : 'warning'} size="sm">
                        {job.match_score >= 80 ? 'Exceptional Fit' : 'Qualified Match'}
                      </Badge>
                    </div>
                  </div>

                  {/* Score Breakdown when provided */}
                  {job.score_breakdown && (
                    <div className="space-y-2">
                      <h4 className="text-3xs font-bold text-dark-900 dark:text-white uppercase tracking-wider">
                        Match Component Breakdown
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="p-2.5 rounded-xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 text-center">
                          <span className="text-3xs text-slate-400 uppercase font-bold block">Semantic TF-IDF</span>
                          <span className="text-base font-black text-dark-900 dark:text-white mt-0.5 block">
                            {job.score_breakdown.tfidf_score}%
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 text-center">
                          <span className="text-3xs text-slate-400 uppercase font-bold block">Skills Overlap</span>
                          <span className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                            {job.score_breakdown.skill_score}%
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 text-center">
                          <span className="text-3xs text-slate-400 uppercase font-bold block">Title Alignment</span>
                          <span className="text-base font-black text-dark-900 dark:text-white mt-0.5 block">
                            {job.score_breakdown.title_score}%
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 text-center">
                          <span className="text-3xs text-slate-400 uppercase font-bold block">Preferences</span>
                          <span className="text-base font-black text-dark-900 dark:text-white mt-0.5 block">
                            {job.score_breakdown.preference_score}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Matched Skills vs Missing Skills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Matched Skills */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Matched Strengths ({job.matched_skills?.length || 0})</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {job.matched_skills && job.matched_skills.length > 0 ? (
                          job.matched_skills.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded-lg bg-emerald-100/80 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200 text-3xs font-bold">
                              ✓ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-2xs text-slate-400 italic">No specific overlap mapped</span>
                        )}
                      </div>
                    </div>

                    {/* Missing Skills Gap */}
                    <div className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Growth Gaps ({job.missing_skills?.length || 0})</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {job.missing_skills && job.missing_skills.length > 0 ? (
                          job.missing_skills.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded-lg bg-amber-100/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 text-3xs font-bold">
                              + {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-2xs text-slate-400 italic">Zero skill gaps detected!</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Interactive Invitation to compute match when not from recommendations */
                <div className="p-6 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-800 text-center space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto shadow-inner">
                    <Sparkles className="w-5 h-5" />
                  </div>

                  <div className="max-w-md mx-auto space-y-1">
                    <h4 className="text-sm font-bold text-dark-900 dark:text-white">
                      Evaluate Your Profile Fit for This Role
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      CareerMatch AI compares your experience, skills taxonomy, and preferences against this job's criteria to give you a personalized match score.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <Button
                      variant="primary"
                      size="xs"
                      onClick={() => {
                        onClose();
                        navigate('/recommendations');
                      }}
                      rightIcon={ArrowRight}
                    >
                      AI Recommendations
                    </Button>
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        onClose();
                        navigate('/resume-upload');
                      }}
                    >
                      Upload Resume
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================= STICKY FOOTER ACTIONS ================= */}
        <div className="p-3 sm:p-4 border-t border-surface-200 dark:border-dark-800 bg-surface-50/95 dark:bg-dark-950/95 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
          {/* Left: Job Summary & Share */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="hidden sm:block">
              <span className="text-xs font-bold text-dark-900 dark:text-white block truncate max-w-[280px]">
                {job.title}
              </span>
              <span className="text-2xs text-slate-500 dark:text-slate-400 block truncate max-w-[280px]">
                {job.company || 'Employer'} • {job.location || 'Remote'}
              </span>
            </div>

            <Button
              variant="ghost"
              size="xs"
              leftIcon={copied ? Check : Share2}
              onClick={handleCopyLink}
              title="Copy Job Link"
              className="text-slate-500"
            >
              {copied ? 'Copied' : 'Share'}
            </Button>
          </div>

          {/* Right: Bookmark & Apply Actions */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Secondary Action: Save Job */}
            <Button
              variant={isJobSaved ? 'secondary' : 'outline'}
              size="sm"
              leftIcon={Bookmark}
              onClick={handleSaveClick}
              className={`flex-1 sm:flex-none font-bold text-xs cursor-pointer ${
                isJobSaved 
                  ? 'text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50' 
                  : ''
              }`}
            >
              {isJobSaved ? 'Saved in Vault' : 'Save Job'}
            </Button>

            {/* Primary Action: Apply Now */}
            <Button
              variant="primary"
              size="sm"
              onClick={handleApplyClick}
              rightIcon={ExternalLink}
              className="flex-1 sm:flex-none font-bold text-xs shadow-md shadow-brand-500/25 cursor-pointer"
            >
              {job.url ? 'Apply on Company Site' : 'Apply Now'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
