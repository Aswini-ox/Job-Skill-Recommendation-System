import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, CheckCircle2, Compass, Cpu, Search, Briefcase } from 'lucide-react';
import { ProgressRing } from '../components/ui/ProgressIndicator';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

/**
 * Phase 8.1 - Homepage
 * Hero with message: "Find the Right Job. Build the Right Skills."
 * CTAs: "Find My Matches" (primary) and "Explore Jobs" (secondary)
 * AI Matching Simulator, 4-step pipeline, features, live stats, and trust metrics
 */
export default function HomePage({ healthStatus }) { const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedDemoSkill, setSelectedDemoSkill] = useState(['Python', 'Docker', 'AWS']);

  const popularSkills = ['Python', 'Docker', 'AWS', 'React', 'SQL', 'Kubernetes', 'FastAPI', 'PyTorch'];

  const toggleSkill = (skill) => { if (selectedDemoSkill.includes(skill)) {
      if (selectedDemoSkill.length > 1) {
        setSelectedDemoSkill(selectedDemoSkill.filter(s => s !== skill)); }
    } else { setSelectedDemoSkill([...selectedDemoSkill, skill]); }
  };

  const demoMatchScore = Math.min(98, 70 + (selectedDemoSkill.length * 5));

  return (
    <div className="space-y-24 py-4 animate-fade-up">
      { /* 1. HERO SECTION */ }
      <section className="relative pt-6 pb-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          { /* Left Column: Copy & CTAs */ }
          <div className="lg:col-span-7 space-y-6">
            { /* Eyebrow */ }
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 dark:bg-brand-950/70 dark:border-brand-800/80 text-xs font-bold text-brand-700 dark:text-brand-300">
              <Sparkles className="w-4 h-4 text-brand-500 animate-pulse-subtle" />
              <span>AI-Powered Career Intelligence</span>
            </div>

            { /* Main Heading per Phase 8.1 */ }
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-dark-900 dark:text-white tracking-tight leading-[1.12]">
              Find the Right Job. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-brand-500 to-accent-600 dark:from-brand-400 dark:to-accent-400">
                Build the Right Skills.
              </span>
            </h1>

            { /* Description */ }
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl">
              CareerMatch AI analyzes your authentic skills, experience, and target roles to match you against <span className="font-semibold text-dark-900 dark:text-white">134,854 verified tech job postings</span> with sub-second TF-IDF and cosine distance inference.
            </p>

            { /* Primary & Secondary Action Buttons */ }
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={ isAuthenticated ? "/recommendations" : "/register" }>
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={ ArrowRight }
                  className="shadow-lg shadow-brand-500/25 hover:scale-[1.02] transform transition-transform font-bold"
                >
                  Find My Matches
                </Button>
              </Link>

              <Link to="/jobs">
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={ Search }
                  className="font-bold"
                >
                  Explore Jobs
                </Button>
              </Link>

              <Link to="/about">
                <Button
                  variant="ghost"
                  size="lg"
                  className="font-semibold text-slate-600 dark:text-slate-300"
                >
                  How It Works
                </Button>
              </Link>
            </div>

            { /* Trust Metrics */ }
            <div className="pt-6 flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success-500" />
                <span>134,854 Tech Job Postings</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success-500" />
                <span>137 Canonical Skills</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success-500" />
                <span>Sub-15ms ML Matching</span>
              </div>
            </div>
          </div>

          { /* Right Column: Interactive Recommendation Simulator Preview */ }
          <div className="lg:col-span-5 relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-accent-500 rounded-3xl blur-xl opacity-20 dark:opacity-30 pointer-events-none" />

            <div className="relative card p-6 sm:p-8 bg-surface-0/95 dark:bg-dark-900/95 border-surface-200 dark:border-dark-800 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-surface-200 dark:border-dark-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-success-500 animate-ping" />
                  <span className="text-2xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Fit Simulator
                  </span>
                </div>
                <Badge variant="brand" size="s">Python Engineer</Badge>
              </div>

              { /* Match Dial & Live Title */ }
              <div className="flex items-center gap-5">
                <ProgressRing score={ demoMatchScore } size="lg" strokeWidth={ 7 } />
                <div className="space-y-1">
                  <span className="text-3xs uppercase font-extrabold tracking-wider text-brand-600 dark:text-brand-400">
                    Calculated Profile Fit
                  </span>
                  <h3 className="text-lg font-bold text-dark-900 dark:text-white leading-tight">
                    Senior Backend Architect
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enterprise Cloud & Microservices
                  </p>
                </div>
              </div>

              { /* Interactive Skill Selector */ }
              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Select candidate skills to simulate live score adjustment:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  { popularSkills.map((skill) => {
                    const active = selectedDemoSkill.includes(skill);
                    return (
                      <button
                        key={skill }
                        type="button"
                        onClick={ () => toggleSkill(skill) }
                        className={ `text-2xs px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-brand-600 text-white shadow-xs'
                            : 'bg-surface-100 dark:bg-dark-800 text-slate-600 dark:text-slate-400 hover:bg-surface-200' }`}
                      >
                        { active ? '✓ ' : '+ ' }{ skill }
                      </button>
                    );
                  })}
                </div>
              </div>

              { /* Simulator CTA */ }
              <div className="pt-2">
                <Link to={ isAuthenticated ? "/recommendations" : "/register" } className="block w-full">
                  <Button
                    variant="accent"
                    size="sm"
                    className="w-full justify-center font-bold"
                    rightIcon={ ArrowRight }
                  >
                    Run Full Profile Matcher
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      { /* 2. HOW IT WORKS: 4-STEP PIPELINE */ }
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="brand" size="sm">Algorithmic Pipeline</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-dark-900 dark:text-white tracking-tight">
            How CareerMatch AI Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            From raw candidate data to sub-second cosine distance matching against 134k live postings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-dark-900 dark:text-white">Profile or Resume Input</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Upload your PDF/DOCX resume or select skills and target roles directly in the interactive selector.
            </p>
          </div>

          <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-2xl bg-accent-500/10 text-accent-600 dark:text-accent-400 flex items-center justify-center font-black text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-dark-900 dark:text-white">Taxonomy Extraction</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Regex patterns and dictionary lookups extract 137 canonical tech skills, domain tools, and frameworks.
            </p>
          </div>

          <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-dark-900 dark:text-white">TF-IDF Vector Index</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Pre-warmed matrix applies sublinear TF and n-gram indexing across 134,854 tech job descriptions.
            </p>
          </div>

          <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4 hover:shadow-card-hover transition-all">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-sm">
              04
            </div>
            <h3 className="text-base font-bold text-dark-900 dark:text-white">Skill Gap Telemetry</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Computes exact missing skills, required prerequisites, and personalized learning roadmaps.
            </p>
          </div>
        </div>
      </section>

      { /* 3. CORE FEATURES GRID */ }
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="accent" size="sm">Platform Capabilities</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-dark-900 dark:text-white tracking-tight">
            Built for Modern Tech Careers
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Engineered with transparent algorithms rather than opaque black boxes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-dark-900 dark:text-white">Custom Dimension Weights</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Fine-tune the recommendation model: adjust weights for skills match, title alignment, and text similarity to match your priorities.
            </p>
          </div>

          <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-dark-900 dark:text-white">Interactive Skill Gap Analysis</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Select your target role and see which skills you have, which are missing, and prioritized suggestions for what to learn next.
            </p>
          </div>

          <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-dark-900 dark:text-white">134k+ Real Tech Jobs</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Search and filter a massive corpus of verified software engineering, data science, cloud, and DevOps job postings with live salary insights.
            </p>
          </div>
        </div>
      </section>

      { /* 4. BOTTOM CALL TO ACTION */ }
      <section className="card p-8 sm:p-12 bg-gradient-to-br from-brand-900 via-dark-900 to-dark-950 text-white border-brand-800/60 shadow-2xl relative overflow-hidden text-center space-y-6">
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <Badge variant="accent" size="sm" className="bg-white/10 text-white border-white/20">
            Get Started Today
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Ready to Find Your Highest-Match Tech Role?
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Join thousands of software engineers, cloud architects, and data scientists using CareerMatch AI to navigate the job market with data-driven precision.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to={ isAuthenticated ? "/recommendations" : "/register" }>
              <Button variant="primary" size="lg" className="bg-blue text-black hover:bg-slate-100 font-bold shadow-lg shadow-white/10" rightIcon={ ArrowRight }>
                Find My Matches
              </Button>
            </Link>
            <Link to="/jobs">
              <Button variant="outline" size="lg" className="text-white border-white/30 hover:bg-white/10 font-bold">
                Explore 134k+ Jobs
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
