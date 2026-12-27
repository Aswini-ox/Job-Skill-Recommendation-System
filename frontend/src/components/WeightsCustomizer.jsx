import React, { useState } from 'react';
import { Sliders, RotateCcw } from 'lucide-react';

export default function WeightsCustomizer({ weights, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const defaultWeights = {
    tfidf: 0.40,
    skill: 0.35,
    title: 0.15,
    preference: 0.10,
  };

  const handleSlider = (key, val) => {
    onChange({
      ...weights,
      [key]: parseFloat(val),
    });
  };

  const handleReset = () => {
    onChange(defaultWeights);
  };

  return (
    <div className="border border-surface-200 dark:border-dark-800 rounded-2xl bg-surface-50/50 dark:bg-dark-850/60 p-3.5 transition-colors">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200"
      >
        <span className="flex items-center gap-2">
          <Sliders className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          Fine-Tune Hybrid AI Scoring Weights
        </span>
        <span className="text-2xs text-brand-600 dark:text-brand-400 font-semibold hover:underline">
          {isOpen ? 'Collapse' : 'Customize Weights'}
        </span>
      </button>

      {isOpen && (
        <div className="mt-3.5 space-y-3.5 pt-3.5 border-t border-surface-200/80 dark:border-dark-750">
          <div>
            <div className="flex justify-between text-2xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              <span>TF-IDF Semantic Vector Similarity</span>
              <span className="font-bold text-dark-900 dark:text-white">{Math.round(weights.tfidf * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={weights.tfidf}
              onChange={(e) => handleSlider('tfidf', e.target.value)}
              className="w-full h-1.5 bg-surface-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-2xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              <span>Canonical Skill Overlap</span>
              <span className="font-bold text-dark-900 dark:text-white">{Math.round(weights.skill * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={weights.skill}
              onChange={(e) => handleSlider('skill', e.target.value)}
              className="w-full h-1.5 bg-surface-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-2xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              <span>Target Role Title Match</span>
              <span className="font-bold text-dark-900 dark:text-white">{Math.round(weights.title * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.00"
              max="0.50"
              step="0.05"
              value={weights.title}
              onChange={(e) => handleSlider('title', e.target.value)}
              className="w-full h-1.5 bg-surface-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-2xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              <span>Experience Level & Work Type Alignment</span>
              <span className="font-bold text-dark-900 dark:text-white">{Math.round(weights.preference * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.00"
              max="0.40"
              step="0.05"
              value={weights.preference}
              onChange={(e) => handleSlider('preference', e.target.value)}
              className="w-full h-1.5 bg-surface-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="text-2xs text-slate-500 hover:text-dark-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-1 font-semibold transition"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Defaults
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
