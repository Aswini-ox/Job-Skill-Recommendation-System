import React, { useState, useEffect } from 'react';
import { Search, X, Plus, Sparkles, Check } from 'lucide-react';
import { getSkillsTaxonomy, searchSkills } from '../services/api';

export default function SkillSelector({ selectedSkills, onChange }) {
  const [taxonomy, setTaxonomy] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    async function loadTaxonomy() {
      try {
        const data = await getSkillsTaxonomy();
        setTaxonomy(data);
      } catch (err) {
        console.error('Failed to load taxonomy', err);
      }
    }
    loadTaxonomy();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchSkills(searchQuery.trim());
        setSearchResults(results);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      onChange(selectedSkills.filter((s) => s !== skill));
    } else {
      onChange([...selectedSkills, skill]);
    }
  };

  const addCustomSkill = () => {
    const trimmed = searchQuery.trim();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      onChange([...selectedSkills, trimmed]);
      setSearchQuery('');
    }
  };

  const categories = taxonomy ? ['All', ...Object.keys(taxonomy.categories)] : ['All'];

  const getSkillsForCategory = () => {
    if (!taxonomy) return [];
    if (activeCategory === 'All') {
      return taxonomy.all_skills.slice(0, 40);
    }
    return taxonomy.categories[activeCategory] || [];
  };

  return (
    <div className="space-y-4">
      {/* Search and Quick Add Input */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomSkill();
              }
            }}
            placeholder="Search skills (e.g. Python, React, Docker, AWS, C++, SQL)..."
            className="w-full pl-10 pr-24 py-2.5 bg-surface-50 border border-surface-200 rounded-2xl text-xs font-medium text-dark-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all dark:bg-dark-800 dark:border-dark-700 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              onClick={addCustomSkill}
              className="absolute right-2 px-3 py-1.5 bg-brand-600 text-white rounded-xl text-2xs font-bold hover:bg-brand-700 transition flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          )}
        </div>

        {/* Autocomplete Dropdown */}
        {searchResults.length > 0 && (
          <div className="absolute top-full mt-1.5 left-0 right-0 z-30 bg-surface-0 dark:bg-dark-850 border border-surface-200 dark:border-dark-700 rounded-2xl shadow-xl max-h-52 overflow-y-auto p-1.5 space-y-0.5">
            {searchResults.map((skill) => {
              const isSelected = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  onClick={() => {
                    toggleSkill(skill);
                    setSearchQuery('');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                    isSelected 
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-bold' 
                      : 'hover:bg-surface-100 dark:hover:bg-dark-750 text-dark-900 dark:text-slate-200'
                  }`}
                >
                  <span>{skill}</span>
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Skills Chips */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Selected Skills ({selectedSkills.length})
          </label>
          {selectedSkills.length > 0 && (
            <button
              onClick={() => onChange([])}
              className="text-2xs text-rose-500 hover:text-rose-600 dark:text-rose-400 font-semibold transition"
            >
              Clear All
            </button>
          )}
        </div>

        {selectedSkills.length === 0 ? (
          <div className="p-4 rounded-2xl border border-dashed border-surface-300 dark:border-dark-750 bg-surface-50/50 dark:bg-dark-850/40 text-center">
            <Sparkles className="w-5 h-5 text-slate-400 dark:text-slate-500 mx-auto mb-1" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">No skills selected yet.</p>
            <p className="text-2xs text-slate-400 dark:text-slate-500">Pick from categories below or search above.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
            {selectedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold shadow-2xs dark:bg-brand-950/50 dark:border-brand-800 dark:text-brand-300 transition-colors"
              >
                {skill}
                <button
                  onClick={() => toggleSkill(skill)}
                  className="p-0.5 hover:bg-brand-200 dark:hover:bg-brand-900 rounded-md text-brand-600 dark:text-brand-400 transition"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Domain Category Filter Tabs */}
      <div>
        <div className="flex items-center gap-1 overflow-x-auto pb-1 mb-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-xl text-2xs font-bold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-dark-900 text-white shadow-xs dark:bg-brand-600 dark:text-white'
                  : 'bg-surface-100 text-slate-600 hover:bg-surface-200 dark:bg-dark-800 dark:text-slate-400 dark:hover:bg-dark-750'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Categorized Quick-Pick Chips */}
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 bg-surface-50 dark:bg-dark-850/60 rounded-2xl border border-surface-200/80 dark:border-dark-800">
          {getSkillsForCategory().map((skill) => {
            const isSelected = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-xs font-semibold'
                    : 'bg-surface-0 border border-surface-200 text-slate-700 hover:border-brand-400 hover:text-brand-600 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-300 dark:hover:border-brand-400 dark:hover:text-brand-300'
                }`}
              >
                {isSelected ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Plus className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                )}
                {skill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
