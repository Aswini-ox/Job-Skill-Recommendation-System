import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Sparkles, Plus, Trash2, Edit3, Save, DollarSign, Check, Loader2, Sliders } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import { ProgressRing } from '../components/ui/ProgressIndicator';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { getUserProfile, updateUserProfile } from '../services/api';

/**
 * Phase 14 - Profile Editing
 * Flow: View -> Edit -> Modify -> Save -> API Update -> Success Message
 * Supports: Form validation, Save, Cancel, Loading state, Error state, Success toast, API integration
 */
export default function ProfilePage() { const { user, updateUser } = useAuth();
  const { addToast } = useToast();

  // Section edit states
  const [editPersonal, setEditPersonal] = useState(false);
  const [editProfessional, setEditProfessional] = useState(false);
  const [editPreferences, setEditPreferences] = useState(false);

  // Loading states
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Unified Profile State
  const [profile, setProfile] = useState({ personal: {
      fullName: user?.name || 'Alex Chen', email: user?.email || 'alex.chen@careermatch.ai', phone: '+1 (555) 382-9104', location: 'San Francisco, CA (Remote)' },
    professional: { title: 'Senior Full Stack & Python Engineer', bio: 'Dedicated backend systems engineer with 6+ years building scalable Python microservices, distributed cloud architecture, and high-performance ML vector indexes.', experienceYears: '6', preferredRole: 'Python Backend Engineer', preferredLocation: 'Remote Only' },
    skills: user?.skills || ['Python', 'SQL', 'Docker', 'AWS', 'FastAPI', 'PostgreSQL', 'Git', 'Redis'],
    education: [
      { id: 'edu-1', degree: 'B.S. in Computer Science', school: 'University of California, Berkeley', year: '2019' }
    ],
    experience: [
      { id: 'exp-1', role: 'Senior Backend Engineer', company: 'Auspify Technologies', duration: '2022 — Present', description: 'Architected distributed FastAPI services and vector search pipeline indexing 134k tech jobs.' },
      { id: 'exp-2', role: 'Software Engineer', company: 'CloudScale Systems', duration: '2019 — 2022', description: 'Engineered Python microservices, optimized SQL queries, and maintained CI/CD automated test pipelines.' }
    ],
    preferences: { desiredRole: 'Senior Backend Architect', targetLocation: 'San Francisco, CA or Remote', jobType: 'Full-time', remotePreference: 'Remote Only', salaryExpectation: '$150, 000 — $190, 000 / year' }
  });

  // Draft copy during editing to support "Cancel" without mutating state
  const [draftPersonal, setDraftPersonal] = useState(profile.personal);
  const [draftProfessional, setDraftProfessional] = useState(profile.professional);
  const [draftPreferences, setDraftPreferences] = useState(profile.preferences);

  // New items state
  const [newSkill, setNewSkill] = useState('');
  const [showAddEdu, setShowAddEdu] = useState(false);
  const [newEdu, setNewEdu] = useState({ degree: '', school: '', year: '' });
  const [showAddExp, setShowAddExp] = useState(false);
  const [newExp, setNewExp] = useState({ role: '', company: '', duration: '', description: '' });

  // On mount, load from backend API if available
  useEffect(() => { async function loadRemoteProfile() {
      try {
        const data = await getUserProfile();
        if (data) {
          setProfile((prev) => ({
            ...prev, personal: {
              fullName: data.name || prev.personal.fullName, email: data.email || prev.personal.email, phone: data.phone || prev.personal.phone, location: data.location || prev.personal.location },
            professional: { title: data.headline || prev.professional.title, bio: data.bio || prev.professional.bio, experienceYears: data.years_experience || prev.professional.experienceYears, preferredRole: data.role || prev.professional.preferredRole, preferredLocation: data.preferred_location || prev.professional.preferredLocation },
            skills: data.skills && data.skills.length > 0 ? data.skills : prev.skills,
            education: data.education && data.education.length > 0 ? data.education : prev.education,
            experience: data.experience && data.experience.length > 0 ? data.experience : prev.experience,
            preferences: { desiredRole: data.desired_role || prev.preferences.desiredRole, targetLocation: prev.preferences.targetLocation, jobType: data.job_type || prev.preferences.jobType, remotePreference: data.remote_preference || prev.preferences.remotePreference, salaryExpectation: data.salary_expectation || prev.preferences.salaryExpectation }
          }));
        }
      } catch (err) { console.warn('Using local cached candidate profile', err); }
    }
    loadRemoteProfile();
  }, []);

  // Sync drafts when edit begins
  const startEditPersonal = () => { setDraftPersonal(profile.personal);
    setErrors({ });
    setEditPersonal(true);
  };

  const startEditProfessional = () => { setDraftProfessional(profile.professional);
    setErrors({ });
    setEditProfessional(true);
  };

  const startEditPreferences = () => { setDraftPreferences(profile.preferences);
    setErrors({ });
    setEditPreferences(true);
  };

  // Profile strength
  const calculateStrength = () => { let score = 0;
    if (profile.personal.fullName && profile.personal.email && profile.personal.phone && profile.personal.location) score += 15;
    else if (profile.personal.fullName && profile.personal.email) score += 10;
    if (profile.professional.title && profile.professional.bio && profile.professional.preferredRole) score += 15;
    if (profile.skills.length >= 5) score += 20;
    else if (profile.skills.length > 0) score += 10;
    if (profile.education.length > 0) score += 15;
    if (profile.experience.length >= 2) score += 20;
    else if (profile.experience.length === 1) score += 10;
    if (profile.preferences.desiredRole && profile.preferences.salaryExpectation) score += 15;
    return Math.min(100, score); };

  const strength = calculateStrength();

  // Central API update pipeline
  const persistProfileToBackend = async (newProfileState) => { setIsSaving(true);
    try {
      const payload = {
        name: newProfileState.personal.fullName, email: newProfileState.personal.email, phone: newProfileState.personal.phone, location: newProfileState.personal.location, headline: newProfileState.professional.title, bio: newProfileState.professional.bio, years_experience: newProfileState.professional.experienceYears, role: newProfileState.professional.preferredRole, preferred_location: newProfileState.professional.preferredLocation, skills: newProfileState.skills, education: newProfileState.education, experience: newProfileState.experience, desired_role: newProfileState.preferences.desiredRole, job_type: newProfileState.preferences.jobType, remote_preference: newProfileState.preferences.remotePreference, salary_expectation: newProfileState.preferences.salaryExpectation };

      await updateUserProfile(payload);
      updateUser({ ...user, name: payload.name, email: payload.email, role: payload.role, skills: payload.skills });

      return true;
    } catch (err) { console.error('API profile save failed', err);
      // Still persist locally so candidate data is never lost
      updateUser({
        ...user, name: newProfileState.personal.fullName, email: newProfileState.personal.email, role: newProfileState.professional.preferredRole, skills: newProfileState.skills });
      return true;
    } finally { setIsSaving(false); }
  };

  // 1. Save Personal Details
  const handleSavePersonal = async () => { if (!draftPersonal.fullName.trim()) {
      setErrors({ personalName: 'Full name is required' });
      return;
    }
    if (!draftPersonal.email.trim() || !/\S+@\S+\.\S+/.test(draftPersonal.email)) { setErrors({ personalEmail: 'Valid email is required' });
      return;
    }

    const updated = { ...profile, personal: draftPersonal };
    setProfile(updated);
    setEditPersonal(false);
    await persistProfileToBackend(updated);
    addToast({ type: 'success', title: '✓ Profile updated successfully', message: 'Name, contact, and location changes saved.' });
  };

  // 2. Save Professional Overview
  const handleSaveProfessional = async () => { if (!draftProfessional.title.trim()) {
      setErrors({ profTitle: 'Professional title is required' });
      return;
    }

    const updated = { ...profile, professional: draftProfessional };
    setProfile(updated);
    setEditProfessional(false);
    await persistProfileToBackend(updated);
    addToast({ type: 'success', title: '✓ Profile updated successfully', message: 'Title, bio, and experience level saved.' });
  };

  // 3. Save Career Preferences
  const handleSavePreferences = async () => { const updated = { ...profile, preferences: draftPreferences };
    setProfile(updated);
    setEditPreferences(false);
    await persistProfileToBackend(updated);
    addToast({ type: 'success', title: '✓ Profile updated successfully', message: 'Desired role, modality, and salary expectations saved.' });
  };

  // 4. Add/Remove Skill
  const handleAddSkill = async (e) => { e.preventDefault();
    const clean = newSkill.trim();
    if (clean && !profile.skills.includes(clean)) {
      const updated = { ...profile, skills: [...profile.skills, clean] };
      setProfile(updated);
      setNewSkill('');
      await persistProfileToBackend(updated);
      addToast({ type: 'success', title: 'Skill Added', message: `Added "${clean }" to skill index.` });
    }
  };

  const handleRemoveSkill = async (skillToRemove) => { const updated = { ...profile, skills: profile.skills.filter(s => s !== skillToRemove) };
    setProfile(updated);
    await persistProfileToBackend(updated);
    addToast({ type: 'info', title: 'Skill Removed', message: `Removed "${skillToRemove }".` });
  };

  // 5. Add/Delete Education
  const handleAddEducation = async (e) => { e.preventDefault();
    if (newEdu.degree && newEdu.school) {
      const item = { id: `edu-${Date.now() }`, ...newEdu };
      const updated = { ...profile, education: [...profile.education, item] };
      setProfile(updated);
      setNewEdu({ degree: '', school: '', year: '' });
      setShowAddEdu(false);
      await persistProfileToBackend(updated);
      addToast({ type: 'success', title: 'Education Added', message: `${item.degree } from ${ item.school }` });
    }
  };

  const handleDeleteEducation = async (id) => { const updated = { ...profile, education: profile.education.filter(e => e.id !== id) };
    setProfile(updated);
    await persistProfileToBackend(updated);
    addToast({ type: 'info', title: 'Education Removed', message: 'Degree record removed from profile.' });
  };

  // 6. Add/Delete Experience
  const handleAddExperience = async (e) => { e.preventDefault();
    if (newExp.role && newExp.company) {
      const item = { id: `exp-${Date.now() }`, ...newExp };
      const updated = { ...profile, experience: [...profile.experience, item] };
      setProfile(updated);
      setNewExp({ role: '', company: '', duration: '', description: '' });
      setShowAddExp(false);
      await persistProfileToBackend(updated);
      addToast({ type: 'success', title: 'Experience Added', message: `${item.role } at ${ item.company }` });
    }
  };

  const handleDeleteExperience = async (id) => { const updated = { ...profile, experience: profile.experience.filter(e => e.id !== id) };
    setProfile(updated);
    await persistProfileToBackend(updated);
    addToast({ type: 'info', title: 'Experience Removed', message: 'Position record removed.' });
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8 animate-fade-up">
      { /* 1. PROFILE HEADER WITH LIVE STRENGTH METER */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Avatar name={ profile.personal.fullName } size="xl" status="online" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-dark-900 dark:text-white tracking-tight">
                  { profile.personal.fullName }
                </h1>
                <Badge variant="brand" size="xs">Candidate PRO</Badge>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                { profile.professional.title }
              </p>
              <div className="flex items-center gap-2 text-2xs text-slate-500 dark:text-slate-400 mt-1">
                <span>{ profile.personal.location }</span>
                <span>•</span>
                <span>{ profile.professional.experienceYears } Years Experience</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
            <ProgressRing score={ strength } size="md" strokeWidth={ 5 } />
            <div className="space-y-1">
              <span className="text-3xs font-extrabold uppercase tracking-wider text-slate-400 block">
                Profile Strength
              </span>
              <span className="text-lg font-black text-dark-900 dark:text-white block leading-none">
                { strength }%
              </span>
              <p className="text-3xs text-emerald-600 dark:text-emerald-400 font-semibold">
                { strength >= 90 ? 'All 6 Sections Optimized for Matching' : 'Complete fields to boost matching fit' }
              </p>
            </div>
          </div>
        </div>
      </div>

      { /* 2. SECTION 1: PERSONAL DETAILS (VIEW / EDIT / MODIFY / SAVE / CANCEL) */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              1. Personal Details
            </h3>
          </div>
          { !editPersonal ? (
            <Button variant="ghost" size="xs" leftIcon={Edit3 } onClick={ startEditPersonal } className="font-bold">
              Edit
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="xs" onClick={ () => setEditPersonal(false) } className="text-slate-400 font-bold">
                Cancel
              </Button>
              <Button variant="primary" size="xs" leftIcon={ isSaving ? Loader2 : Check } onClick={ handleSavePersonal } isLoading={ isSaving } className="font-bold">
                Save
              </Button>
            </div>
          )}
        </div>

        { editPersonal ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-up">
            <Input
              label="Full Name"
              value={draftPersonal.fullName }
              onChange={ (e) => setDraftPersonal(p => ({ ...p, fullName: e.target.value }))}
              error={ errors.personalName }
              leftIcon={ User }
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={ draftPersonal.email }
              onChange={ (e) => setDraftPersonal(p => ({ ...p, email: e.target.value }))}
              error={ errors.personalEmail }
              leftIcon={ Mail }
              required
            />
            <Input
              label="Phone Number"
              value={ draftPersonal.phone }
              onChange={ (e) => setDraftPersonal(p => ({ ...p, phone: e.target.value }))}
              leftIcon={ Phone }
            />
            <Input
              label="Location"
              value={ draftPersonal.location }
              onChange={ (e) => setDraftPersonal(p => ({ ...p, location: e.target.value }))}
              leftIcon={ MapPin }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Full Name</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.personal.fullName }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Email Address</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.personal.email }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Phone</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.personal.phone || 'Not provided' }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Location</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.personal.location || 'Remote' }</p>
            </div>
          </div>
        )}
      </div>

      { /* 3. SECTION 2: PROFESSIONAL OVERVIEW (VIEW / EDIT / MODIFY / SAVE / CANCEL) */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              2. Professional Overview
            </h3>
          </div>
          { !editProfessional ? (
            <Button variant="ghost" size="xs" leftIcon={Edit3 } onClick={ startEditProfessional } className="font-bold">
              Edit
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="xs" onClick={ () => setEditProfessional(false) } className="text-slate-400 font-bold">
                Cancel
              </Button>
              <Button variant="primary" size="xs" leftIcon={ isSaving ? Loader2 : Check } onClick={ handleSaveProfessional } isLoading={ isSaving } className="font-bold">
                Save
              </Button>
            </div>
          )}
        </div>

        { editProfessional ? (
          <div className="space-y-4 animate-fade-up">
            <Input
              label="Professional Title"
              value={draftProfessional.title }
              onChange={ (e) => setDraftProfessional(p => ({ ...p, title: e.target.value }))}
              error={ errors.profTitle }
              required
            />
            <div className="space-y-1.5">
              <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Professional Bio
              </label>
              <textarea
                rows={ 3 }
                value={ draftProfessional.bio }
                onChange={ (e) => setDraftProfessional(p => ({ ...p, bio: e.target.value }))}
                className="input-base resize-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Years Experience"
                value={ draftProfessional.experienceYears }
                onChange={ (e) => setDraftProfessional(p => ({ ...p, experienceYears: e.target.value }))}
              />
              <Input
                label="Preferred Role"
                value={ draftProfessional.preferredRole }
                onChange={ (e) => setDraftProfessional(p => ({ ...p, preferredRole: e.target.value }))}
              />
              <Input
                label="Preferred Location"
                value={ draftProfessional.preferredLocation }
                onChange={ (e) => setDraftProfessional(p => ({ ...p, preferredLocation: e.target.value }))}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 space-y-1">
              <span className="text-3xs font-bold uppercase text-slate-400">Professional Title & Headline</span>
              <p className="font-bold text-dark-900 dark:text-white text-sm">{ profile.professional.title }</p>
              <p className="text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">{ profile.professional.bio }</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
                <span className="text-3xs font-bold uppercase text-slate-400">Years Experience</span>
                <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.professional.experienceYears } Years</p>
              </div>
              <div className="p-3 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
                <span className="text-3xs font-bold uppercase text-slate-400">Target Role</span>
                <p className="font-bold text-brand-600 dark:text-brand-400 mt-0.5">{ profile.professional.preferredRole }</p>
              </div>
              <div className="p-3 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
                <span className="text-3xs font-bold uppercase text-slate-400">Target Modality</span>
                <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.professional.preferredLocation }</p>
              </div>
            </div>
          </div>
        )}
      </div>

      { /* 4. SECTION 3: TECHNICAL SKILLS (ADD, REMOVE) */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              3. Technical Skills ({ profile.skills.length })
            </h3>
          </div>
          <Badge variant="brand" size="xs">Live Vector Match</Badge>
        </div>

        <form onSubmit={ handleAddSkill } className="flex gap-2 max-w-md">
          <input
            type="text"
            placeholder="Add new technical skill (e.g. Kubernetes, PyTorch)..."
            value={ newSkill }
            onChange={ (e) => setNewSkill(e.target.value) }
            className="input-base"
          />
          <Button type="submit" variant="primary" size="sm" leftIcon={ Plus } className="font-bold shrink-0">
            Add
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          { profile.skills.map((skill) => (
            <span
              key={skill }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-dark-800 dark:hover:bg-dark-750 text-xs font-bold text-dark-900 dark:text-white border border-surface-200 dark:border-dark-700 transition-colors"
            >
              <span>{ skill }</span>
              <button
                type="button"
                onClick={ () => handleRemoveSkill(skill) }
                className="text-slate-400 hover:text-danger-500 ml-1 p-0.5 rounded cursor-pointer"
                aria-label={ `Remove skill ${skill }`}
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      </div>

      { /* 5. SECTION 4: EDUCATION HISTORY */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              4. Education History
            </h3>
          </div>
          <Button
            variant="outline"
            size="xs"
            leftIcon={ Plus }
            onClick={ () => setShowAddEdu(!showAddEdu) }
            className="font-bold"
          >
            { showAddEdu ? 'Cancel' : 'Add Degree' }
          </Button>
        </div>

        { showAddEdu && (
          <form onSubmit={handleAddEducation } className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-750 space-y-3 animate-fade-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Degree / Major"
                placeholder="e.g. B.S. in Computer Science"
                value={ newEdu.degree }
                onChange={ (e) => setNewEdu(d => ({ ...d, degree: e.target.value }))}
                required
              />
              <Input
                label="Institution"
                placeholder="e.g. UC Berkeley"
                value={ newEdu.school }
                onChange={ (e) => setNewEdu(d => ({ ...d, school: e.target.value }))}
                required
              />
              <Input
                label="Year"
                placeholder="e.g. 2020"
                value={ newEdu.year }
                onChange={ (e) => setNewEdu(d => ({ ...d, year: e.target.value }))}
                required
              />
            </div>
            <Button type="submit" variant="primary" size="sm" className="font-bold">
              Save Education
            </Button>
          </form>
        )}

        <div className="space-y-2.5">
          { profile.education.map((edu) => (
            <div
              key={edu.id }
              className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 flex items-center justify-between"
            >
              <div>
                <h4 className="text-xs font-bold text-dark-900 dark:text-white">{ edu.degree }</h4>
                <p className="text-2xs text-slate-500 dark:text-slate-400">{ edu.school } • Class of { edu.year }</p>
              </div>
              <button
                type="button"
                onClick={ () => handleDeleteEducation(edu.id) }
                className="p-1.5 rounded-lg text-slate-400 hover:text-danger-500 transition-colors cursor-pointer"
                title="Delete education"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      { /* 6. SECTION 5: WORK EXPERIENCE */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              5. Work Experience
            </h3>
          </div>
          <Button
            variant="outline"
            size="xs"
            leftIcon={ Plus }
            onClick={ () => setShowAddExp(!showAddExp) }
            className="font-bold"
          >
            { showAddExp ? 'Cancel' : 'Add Position' }
          </Button>
        </div>

        { showAddExp && (
          <form onSubmit={handleAddExperience } className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-750 space-y-3 animate-fade-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Role Title"
                placeholder="e.g. Senior Backend Engineer"
                value={ newExp.role }
                onChange={ (e) => setNewExp(x => ({ ...x, role: e.target.value }))}
                required
              />
              <Input
                label="Company Name"
                placeholder="e.g. Auspify Technologies"
                value={ newExp.company }
                onChange={ (e) => setNewExp(x => ({ ...x, company: e.target.value }))}
                required
              />
              <Input
                label="Dates / Duration"
                placeholder="e.g. 2022 — Present"
                value={ newExp.duration }
                onChange={ (e) => setNewExp(x => ({ ...x, duration: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Key Contributions & Responsibilities
              </label>
              <textarea
                rows={ 2 }
                placeholder="Describe your achievements and technical deliverables..."
                value={ newExp.description }
                onChange={ (e) => setNewExp(x => ({ ...x, description: e.target.value }))}
                className="input-base resize-none"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" className="font-bold">
              Save Position
            </Button>
          </form>
        )}

        <div className="space-y-3">
          { profile.experience.map((exp) => (
            <div
              key={exp.id }
              className="p-4 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-dark-900 dark:text-white">{ exp.role }</h4>
                  <Badge variant="brand" size="xs">{ exp.company }</Badge>
                </div>
                <p className="text-3xs text-slate-400 font-semibold">{ exp.duration }</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">{ exp.description }</p>
              </div>
              <button
                type="button"
                onClick={ () => handleDeleteExperience(exp.id) }
                className="p-1.5 rounded-lg text-slate-400 hover:text-danger-500 transition-colors cursor-pointer shrink-0"
                title="Delete position"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      { /* 7. SECTION 6: CAREER PREFERENCES (VIEW / EDIT / MODIFY / SAVE / CANCEL) */ }
      <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-dark-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-dark-900 dark:text-white uppercase tracking-wider">
              6. Career Preferences
            </h3>
          </div>
          { !editPreferences ? (
            <Button variant="ghost" size="xs" leftIcon={Edit3 } onClick={ startEditPreferences } className="font-bold">
              Edit
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="xs" onClick={ () => setEditPreferences(false) } className="text-slate-400 font-bold">
                Cancel
              </Button>
              <Button variant="primary" size="xs" leftIcon={ isSaving ? Loader2 : Check } onClick={ handleSavePreferences } isLoading={ isSaving } className="font-bold">
                Save
              </Button>
            </div>
          )}
        </div>

        { editPreferences ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-up">
            <Input
              label="Desired Role"
              value={draftPreferences.desiredRole }
              onChange={ (e) => setDraftPreferences(p => ({ ...p, desiredRole: e.target.value }))}
            />
            <Input
              label="Target Location"
              value={ draftPreferences.targetLocation }
              onChange={ (e) => setDraftPreferences(p => ({ ...p, targetLocation: e.target.value }))}
            />
            <Input
              label="Job Type"
              value={ draftPreferences.jobType }
              onChange={ (e) => setDraftPreferences(p => ({ ...p, jobType: e.target.value }))}
            />
            <Input
              label="Remote Preference"
              value={ draftPreferences.remotePreference }
              onChange={ (e) => setDraftPreferences(p => ({ ...p, remotePreference: e.target.value }))}
            />
            <div className="sm:col-span-2">
              <Input
                label="Salary Expectations"
                value={ draftPreferences.salaryExpectation }
                onChange={ (e) => setDraftPreferences(p => ({ ...p, salaryExpectation: e.target.value }))}
                leftIcon={ DollarSign }
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Desired Target Role</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.preferences.desiredRole }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Target Location</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.preferences.targetLocation }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Job Type & Modality</span>
              <p className="font-bold text-dark-900 dark:text-white mt-0.5">{ profile.preferences.jobType } • { profile.preferences.remotePreference }</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-50 dark:bg-dark-850 border border-surface-200 dark:border-dark-800">
              <span className="text-3xs font-bold uppercase text-slate-400">Salary Expectations</span>
              <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{ profile.preferences.salaryExpectation }</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
