import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import JobCard from '../components/JobCard';
import JobDetailModal from '../components/JobDetailModal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { useSavedJobs } from '../hooks/useSavedJobs';

export default function SavedJobsPage() { const { savedJobs, savedCount, isSaved, toggleSave } = useSavedJobs();
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredJobs = savedJobs.filter((job) => { if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      job.title?.toLowerCase().includes(q) ||
      job.company?.toLowerCase().includes(q) ||
      job.skills?.some((s) => s.toLowerCase().includes(q))
    ); });

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6 animate-fade-up">
      { /* Header */ }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-dark-900 dark:text-white tracking-tight">
              Saved Jobs Vault
            </h1>
            <Badge variant="brand" size="sm">{ savedCount } Saved</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track and review your bookmarked tech positions and apply when ready
          </p>
        </div>

        <Link to="/jobs">
          <Button variant="primary" size="sm" rightIcon={ ArrowRight } className="font-bold">
            Find More Jobs
          </Button>
        </Link>
      </div>

      { savedCount === 0 ? (
        <EmptyState
          title="No Saved Jobs Yet"
          description="You haven't bookmarked any jobs yet. Browse 134, 854+ tech opportunities and click the bookmark icon on any job card to save it here."
          actionText="Browse Job Postings"
          onAction={() => window.location.assign('/jobs') }
        />
      ) : (
        <div className="space-y-4">
          { /* Search bar inside saved jobs */ }
          <div className="max-w-md">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search within your saved jobs..."
                value={ searchQuery }
                onChange={ (e) => setSearchQuery(e.target.value) }
                className="input-base pl-10"
              />
            </div>
          </div>

          { /* Grid */ }
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            { filteredJobs.map((job) => (
              <JobCard
                key={job.id || job.job_id }
                job={ job }
                onSelect={ (j) => setSelectedJob(j) }
                isSaved={ isSaved(job.id || job.job_id) }
                onToggleSave={ toggleSave }
              />
            ))}
          </div>
        </div>
      )}

      { /* Modal */ }
      { selectedJob && (
        <JobDetailModal
          job={selectedJob }
          isOpen={ Boolean(selectedJob) }
          onClose={ () => setSelectedJob(null) }
          isSaved={ isSaved(selectedJob.id || selectedJob.job_id) }
          onToggleSave={ toggleSave }
        />
      )}
    </div>
  );
}
