import React, { useState } from 'react';
import { 
  Compass, 
  Target, 
  AlertCircle, 
  Loader2
} from 'lucide-react';
import SkillSelector from '../components/SkillSelector';
import CareerRoadmapCard from '../components/CareerRoadmapCard';
import { getSkillGapAnalysis } from '../services/api';

export default function SkillGapPage() {
  const [skills, setSkills] = useState(['Python', 'SQL', 'Git']);
  const [targetRole, setTargetRole] = useState('Senior Machine Learning Engineer');
  const [industry, setIndustry] = useState('AI & Machine Learning');
  const [isLoading, setIsLoading] = useState(false);
  const [gapData, setGapData] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyzeGap = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSkillGapAnalysis({
        user_skills: skills,
        target_role: targetRole,
        industry: industry === 'All' ? null : industry,
      });
      setGapData(data);
    } catch (err) {
      console.error(err);
      setError('Failed to calculate skill gap. Ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Hero */}
      <div className="card p-8 bg-gradient-to-r from-purple-700 via-brand-700 to-brand-600 text-white rounded-3xl shadow-xl dark:shadow-glow-accent">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold mb-3">
            <Target className="w-4 h-4 text-purple-200" />
            AI Career Pathway & Skill Gap Visualizer
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            Bridge the Gap to Your Target Role
          </h1>
          <p className="text-sm text-purple-100 font-medium leading-relaxed">
            Compare your current technical skills against market demand across 134,854 job postings. Discover high-priority missing skills and follow your structured 3-phase roadmap.
          </p>
        </div>
      </div>

      {/* Input Configuration */}
      <div className="card p-6 bg-surface-0 border-surface-200 dark:bg-dark-900 dark:border-dark-800 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Cloud Architect, ML Engineer, Tech Lead"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Domain / Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="select-base"
            >
              <option value="Software Engineering">Software Engineering</option>
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Data & Analytics">Data & Analytics</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Frontend Development">Frontend Development</option>
              <option value="Backend Development">Backend Development</option>
            </select>
          </div>
        </div>

        <div className="pt-2 border-t border-surface-200 dark:border-dark-800">
          <SkillSelector selectedSkills={skills} onChange={setSkills} />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyzeGap}
          disabled={isLoading}
          className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition hover:scale-[1.01]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing Market Demand for Missing Skills...</span>
            </>
          ) : (
            <>
              <Compass className="w-4 h-4" />
              <span>Analyze Skill Gaps & Generate Roadmap</span>
            </>
          )}
        </button>
      </div>

      {/* Gap Analysis Output */}
      {gapData && (
        <div className="space-y-6 animate-fade-up">
          {/* Missing Skills Grid */}
          <div className="card p-6 bg-surface-0 border-surface-200 dark:bg-dark-900 dark:border-dark-800 space-y-4">
            <h3 className="text-sm font-bold text-dark-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              High-Priority Missing Skills for "{gapData.target_role}"
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {gapData.top_missing_skills.map((item) => (
                <div
                  key={item.skill}
                  className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/80 dark:border-dark-750 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-xs text-dark-900 dark:text-white">{item.skill}</div>
                    <div className="text-2xs text-slate-500 dark:text-slate-400">
                      Demand: {item.frequency_in_top_jobs} jobs
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-xl text-2xs font-extrabold ${
                    item.importance === 'Must Have'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
                      : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  }`}>
                    {item.importance}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Roadmap */}
          <CareerRoadmapCard
            roadmap={gapData.learning_roadmap}
            targetRole={gapData.target_role}
          />
        </div>
      )}
    </div>
  );
}
