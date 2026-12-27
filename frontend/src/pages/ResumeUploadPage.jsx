import React, { useState } from 'react';
import { 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Loader2
} from 'lucide-react';
import ResumeDropzone from '../components/ResumeDropzone';
import JobCard from '../components/JobCard';
import JobDetailModal from '../components/JobDetailModal';
import CareerRoadmapCard from '../components/CareerRoadmapCard';
import { uploadResumeAndRecommend } from '../services/api';

export default function ResumeUploadPage() {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('Mid');
  const [workType, setWorkType] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelected = (uploadedFile) => {
    setFile(uploadedFile);
    setError(null);
  };

  const handleScanAndRecommend = async () => {
    if (!file) {
      setError('Please upload a resume file first (PDF, DOCX, TXT).');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('target_role', targetRole);
      formData.append('experience_level', experienceLevel);
      if (workType !== 'All') {
        formData.append('preferred_work_type', workType);
      }
      formData.append('top_n', 20);

      const data = await uploadResumeAndRecommend(formData);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to parse resume and generate recommendations.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Hero */}
      <div className="card p-8 bg-gradient-to-r from-accent-600 via-brand-600 to-brand-700 text-white rounded-3xl shadow-xl dark:shadow-glow-accent">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold mb-3">
            <FileText className="w-4 h-4 text-accent-200" />
            Instant Resume Scanner & Parser
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            Upload Your Resume for Automated AI Matching
          </h1>
          <p className="text-sm text-brand-100 leading-relaxed font-medium">
            Upload your resume in PDF, DOCX, or TXT format. Our NLP pipeline will automatically extract your technical skills, evaluate job fit across 134,854 tech roles, and identify missing skills.
          </p>
        </div>
      </div>

      {/* Upload and Controls Card */}
      <div className="card p-6 bg-surface-0 border-surface-200 dark:bg-dark-900 dark:border-dark-800 space-y-6">
        <ResumeDropzone onFileSelected={handleFileSelected} isLoading={isLoading} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Desired Target Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Frontend Developer"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="select-base"
            >
              <option value="Entry">Entry Level</option>
              <option value="Mid">Mid Level</option>
              <option value="Senior">Senior Level</option>
              <option value="Executive">Executive</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Work Location Preference
            </label>
            <select
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
              className="select-base"
            >
              <option value="All">All Types</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleScanAndRecommend}
          disabled={!file || isLoading}
          className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Parsing Resume & Matching 134k+ Postings...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Parse Resume & Generate Recommendations</span>
            </>
          )}
        </button>
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6 animate-fade-up">
          {/* Extracted Skills Card */}
          <div className="card p-6 bg-surface-0 border-surface-200 dark:bg-dark-900 dark:border-dark-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-dark-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Skills Automatically Extracted from Your Resume ({result.user_profile.skills.length})
              </h3>
              <span className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
                Inference: {result.summary.inference_time_ms} ms
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.user_profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-xl bg-brand-50 border border-brand-200 text-brand-800 text-xs font-bold dark:bg-brand-950/50 dark:border-brand-800 dark:text-brand-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Career Roadmap */}
          {result.skill_gap_analysis?.learning_roadmap && (
            <CareerRoadmapCard
              roadmap={result.skill_gap_analysis.learning_roadmap}
              targetRole={result.user_profile.target_role}
            />
          )}

          {/* Recommended Jobs Grid */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Matched Tech Jobs ({result.recommendations.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.recommendations.map((job) => (
                <JobCard
                  key={job.job_id || job.rank}
                  job={job}
                  onSelect={(j) => setSelectedJob(j)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedJob && (
        <JobDetailModal job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  );
}
