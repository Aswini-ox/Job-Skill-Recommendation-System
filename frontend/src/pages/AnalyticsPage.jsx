import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Briefcase, 
  Cpu, 
  Layers, 
  Users, 
  Loader2,
  Building2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { getAnalyticsOverview } from '../services/api';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#6366f1', '#14b8a6'];

export default function AnalyticsPage({ theme }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await getAnalyticsOverview();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStats();
  }, []);

  if (isLoading) {
    return (
      <div className="card p-16 text-center bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600 dark:text-brand-400 mx-auto" />
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Aggregating market intelligence from 134,854 tech job records...</p>
      </div>
    );
  }

  if (!data) return null;

  const topSkillsChartData = data.top_skills.slice(0, 12).map((s) => ({
    name: s.skill,
    count: s.count,
    percentage: s.percentage,
  }));

  const industryPieData = data.industry_distribution.map((item) => ({
    name: item.industry,
    value: item.job_count,
  }));

  const isDark = theme === 'dark';
  const axisColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="card p-8 bg-gradient-to-r from-brand-700 via-dark-900 to-accent-600 text-white rounded-3xl shadow-xl dark:shadow-glow-brand">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold mb-3">
            <TrendingUp className="w-4 h-4 text-brand-200" />
            Tech Market Intelligence & Data Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            Skill Demand & Hiring Trends ({data.total_jobs.toLocaleString()} Tech Jobs)
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed font-medium">
            Real-time market insights synthesized from 134,854 tech job postings across software engineering, AI/ML, cloud, and data domains.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2 text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            <Briefcase className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Total Cleaned Postings
          </div>
          <div className="text-2xl font-black text-dark-900 dark:text-white">
            {data.total_jobs.toLocaleString()}
          </div>
          <p className="text-2xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">100% Tech Roles Indexed</p>
        </div>

        <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2 text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            <Cpu className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            Unique Canonical Skills
          </div>
          <div className="text-2xl font-black text-dark-900 dark:text-white">
            {data.total_unique_skills}
          </div>
          <p className="text-2xs text-slate-500 dark:text-slate-400 font-medium mt-1">9 Categorized Domains</p>
        </div>

        <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2 text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Top In-Demand Skill
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {data.top_skills[0]?.skill || 'Python'}
          </div>
          <p className="text-2xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            In {data.top_skills[0]?.percentage}% of postings
          </p>
        </div>

        <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2 text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Top Domain Sector
          </div>
          <div className="text-2xl font-black text-dark-900 dark:text-white truncate">
            {data.industry_distribution[0]?.industry.split(' ')[0] || 'Software'}
          </div>
          <p className="text-2xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            {data.industry_distribution[0]?.percentage}% market share
          </p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Top In-Demand Skills Bar Chart */}
        <div className="lg:col-span-7 card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
          <h3 className="text-sm font-bold text-dark-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Top 12 In-Demand Technical Skills
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkillsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 11, fill: axisColor }} interval={0} stroke={axisColor} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} stroke={axisColor} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-dark-900 dark:bg-dark-800 text-white p-3 rounded-2xl text-xs shadow-xl border border-dark-700">
                          <div className="font-bold">{d.name}</div>
                          <div>Total Postings: {d.count.toLocaleString()}</div>
                          <div className="text-brand-300">Occurrence: {d.percentage}%</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Industry Sector Distribution */}
        <div className="lg:col-span-5 card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
          <h3 className="text-sm font-bold text-dark-900 dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            Industry Domain Distribution
          </h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {industryPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0];
                      return (
                        <div className="bg-dark-900 dark:bg-dark-800 text-white p-3 rounded-2xl text-xs shadow-xl border border-dark-700">
                          <div className="font-bold">{d.name}</div>
                          <div>Jobs: {d.value.toLocaleString()}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Hiring Companies & Experience Level */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Top Companies */}
        <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
          <h3 className="text-sm font-bold text-dark-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Top Tech Employers by Volume
          </h3>
          <div className="space-y-2">
            {data.top_companies.map((comp, idx) => (
              <div key={comp.company} className="flex items-center justify-between p-3 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200/60 dark:border-dark-750">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-surface-200 dark:bg-dark-750 text-slate-600 dark:text-slate-300 flex items-center justify-center text-2xs font-bold">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-xs text-dark-900 dark:text-white">{comp.company}</span>
                </div>
                <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                  {comp.postings.toLocaleString()} jobs
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Experience Level & Work Type Breakdown */}
        <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-dark-900 dark:text-white mb-3">Experience Level Breakdown</h3>
            <div className="space-y-2.5">
              {data.experience_distribution.map((exp) => (
                <div key={exp.experience_level}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{exp.experience_level} Level</span>
                    <span className="text-slate-500 dark:text-slate-400">{exp.percentage}% ({exp.count.toLocaleString()})</span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-100 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 dark:bg-brand-500 rounded-full"
                      style={{ width: `${exp.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-surface-200 dark:border-dark-800">
            <h3 className="text-sm font-bold text-dark-900 dark:text-white mb-3">Work Type Distribution</h3>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              {data.work_type_distribution.map((wt) => (
                <div key={wt.work_type} className="p-3 bg-surface-50 dark:bg-dark-850 rounded-2xl border border-surface-200 dark:border-dark-750">
                  <div className="text-2xs text-slate-400 dark:text-slate-500 font-medium">{wt.work_type}</div>
                  <div className="text-base font-bold text-dark-900 dark:text-white mt-0.5">{wt.count.toLocaleString()}</div>
                  <div className="text-2xs font-semibold text-brand-600 dark:text-brand-400">{wt.percentage}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
