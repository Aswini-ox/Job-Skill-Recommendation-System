import { useState, useEffect } from 'react';

export function useSavedJobs() {
  const [savedJobs, setSavedJobs] = useState(() => {
    try {
      const stored = localStorage.getItem('careermatch_saved_jobs');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse saved jobs', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('careermatch_saved_jobs', JSON.stringify(savedJobs));
    } catch (e) {
      console.error('Failed to save jobs', e);
    }
  }, [savedJobs]);

  const isSaved = (jobId) => {
    if (!jobId) return false;
    return savedJobs.some(j => (j.id || j.job_id || j.title) === jobId);
  };

  const toggleSave = (job) => {
    if (!job) return;
    const jobId = job.id || job.job_id || job.title;
    setSavedJobs(prev => {
      const exists = prev.some(j => (j.id || j.job_id || j.title) === jobId);
      if (exists) {
        return prev.filter(j => (j.id || j.job_id || j.title) !== jobId);
      } else {
        return [...prev, { ...job, savedAt: new Date().toISOString() }];
      }
    });
  };

  return {
    savedJobs,
    savedCount: savedJobs.length,
    isSaved,
    toggleSave,
  };
}
