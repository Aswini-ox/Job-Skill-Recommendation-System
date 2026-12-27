import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, Loader2 } from 'lucide-react';

export default function ResumeDropzone({ onFileSelected, isLoading }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      onFileSelected(file);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileSelected(file);
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-center ${
        dragActive
          ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-950/40 scale-[1.01]'
          : selectedFile
          ? 'border-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/30 dark:border-emerald-700'
          : 'border-surface-300 bg-surface-50/50 dark:border-dark-750 dark:bg-dark-850/40 hover:border-brand-400 dark:hover:border-brand-500'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt"
        onChange={handleChange}
        className="hidden"
      />

      <div className="flex flex-col items-center justify-center gap-3">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-105 ${
          selectedFile
            ? 'bg-emerald-600 text-white shadow-emerald-500/25'
            : 'bg-brand-600 dark:bg-brand-500 text-white shadow-brand-500/25'
        }`}>
          {isLoading ? (
            <Loader2 className="w-7 h-7 animate-spin" />
          ) : selectedFile ? (
            <CheckCircle2 className="w-7 h-7" />
          ) : (
            <UploadCloud className="w-7 h-7" />
          )}
        </div>

        <div>
          <h4 className="text-sm font-extrabold text-dark-900 dark:text-white">
            {selectedFile ? selectedFile.name : 'Upload Your Resume for Automated AI Matching'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedFile
              ? `${(selectedFile.size / 1024).toFixed(1)} KB — Click or drop another file to replace`
              : 'Supports PDF, DOCX, and TXT files (Up to 10MB)'}
          </p>
        </div>

        <button
          type="button"
          className="px-4 py-2 rounded-xl bg-surface-0 dark:bg-dark-800 border border-surface-200 dark:border-dark-700 shadow-xs text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-surface-100 dark:hover:bg-dark-750 transition mt-1"
        >
          {selectedFile ? 'Select Different File' : 'Browse Files'}
        </button>
      </div>
    </div>
  );
}
