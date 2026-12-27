'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import {
  deleteEducationAction,
  deleteExperienceAction,
  deleteSkillAction,
  deleteSocialLinkAction,
  saveEducationAction,
  saveExperienceAction,
  saveProfileAction,
  saveSkillAction,
  saveSocialLinkAction,
} from '@/app/actions/admin';
import type {
  AvailabilityKind,
  EducationEntry,
  ExperienceEntry,
  ProfileSettings,
  PublishStatus,
  SkillEntry,
  SkillLevel,
  SocialLink,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { MediaPickerModal } from './MediaPickerModal';

interface ProfileManagerProps {
  profile: ProfileSettings;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillEntry[];
  socialLinks: SocialLink[];
}

export function ProfileManager({
  profile: initialProfile,
  experience: initialExp,
  education: initialEdu,
  skills: initialSkills,
  socialLinks: initialSocial,
}: ProfileManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<'profile' | 'experience' | 'education' | 'skills' | 'social'>('profile');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [profile, setProfile] = useState({
    ...initialProfile,
    phone: initialProfile.phone ?? '',
    profile_image_url: initialProfile.profile_image_url ?? '',
  });

  // Quick-add forms
  const [newExp, setNewExp] = useState({
    company: '',
    location: '',
    role: '',
    period_label: '',
    highlights_text: '',
  });
  const [newEdu, setNewEdu] = useState({
    degree: '',
    institution: '',
    location: '',
    period_label: '',
    description: '',
  });
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Design',
    proficiency: 'Intermediate' as SkillLevel,
    proficiency_score: 75,
  });
  const [newSocial, setNewSocial] = useState({
    platform: '',
    label: '',
    url: '',
    is_visible: true,
  });

  const handleSaveProfile = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveProfileAction({
        ...profile,
        phone: profile.phone || null,
        profile_image_url: profile.profile_image_url || null,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const handleAddExp = () => {
    startTransition(async () => {
      const res = await saveExperienceAction(null, {
        company: newExp.company,
        location: newExp.location,
        role: newExp.role,
        period_label: newExp.period_label,
        highlights: newExp.highlights_text
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        sort_order: initialExp.length + 1,
        status: 'published' as PublishStatus,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      if (res.ok) {
        setNewExp({ company: '', location: '', role: '', period_label: '', highlights_text: '' });
        router.refresh();
      }
    });
  };

  const handleAddEdu = () => {
    startTransition(async () => {
      const res = await saveEducationAction(null, {
        ...newEdu,
        sort_order: initialEdu.length + 1,
        status: 'published' as PublishStatus,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      if (res.ok) {
        setNewEdu({ degree: '', institution: '', location: '', period_label: '', description: '' });
        router.refresh();
      }
    });
  };

  const handleAddSkill = () => {
    startTransition(async () => {
      const res = await saveSkillAction(null, {
        ...newSkill,
        sort_order: initialSkills.length + 1,
        status: 'published' as PublishStatus,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      if (res.ok) {
        setNewSkill({ name: '', category: 'Design', proficiency: 'Intermediate', proficiency_score: 75 });
        router.refresh();
      }
    });
  };

  const handleAddSocial = () => {
    startTransition(async () => {
      const res = await saveSocialLinkAction(null, {
        ...newSocial,
        label: newSocial.label || newSocial.platform,
        sort_order: initialSocial.length + 1,
      });
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      if (res.ok) {
        setNewSocial({ platform: '', label: '', url: '', is_visible: true });
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#B7F36B]">
            Identity &amp; CV
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F4EF]">
            Profile &amp; Content Settings
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#F5F4EF]/10 pb-3">
        {(
          [
            { id: 'profile', label: 'Profile & Availability' },
            { id: 'experience', label: `Experience (${initialExp.length})` },
            { id: 'education', label: `Education (${initialEdu.length})` },
            { id: 'skills', label: `Skills (${initialSkills.length})` },
            { id: 'social', label: `Social Links (${initialSocial.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-4 py-2 font-display text-xs uppercase tracking-[0.14em] transition-colors',
              tab === t.id
                ? 'bg-[#B7F36B] font-semibold text-[#111318]'
                : 'border border-[#F5F4EF]/12 bg-[#191D24] text-[#A3A7B0] hover:text-[#F5F4EF]'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={cn(
            'flex items-center justify-between rounded-md border px-4 py-2.5 text-xs',
            feedback.type === 'ok'
              ? 'border-[#B7F36B]/30 bg-[#B7F36B]/10 text-[#B7F36B]'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* TAB: PROFILE */}
      {tab === 'profile' && (
        <div className="space-y-6 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6 md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Full Name
              </label>
              <input
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Professional Title
              </label>
              <input
                value={profile.professional_title}
                onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Hero Subheadline
              </label>
              <input
                value={profile.hero_subheadline}
                onChange={(e) => setProfile({ ...profile, hero_subheadline: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Experience Years
              </label>
              <input
                value={profile.experience_years}
                onChange={(e) => setProfile({ ...profile, experience_years: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Public Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Public Location (City/Country only)
              </label>
              <input
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Optional Phone Number
              </label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-[#A3A7B0]">
                <input
                  type="checkbox"
                  checked={profile.show_phone}
                  onChange={(e) => setProfile({ ...profile, show_phone: e.target.checked })}
                />
                Display phone publicly on Contact page
              </label>
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Profile Portrait URL
              </label>
              <div className="flex gap-2">
                <input
                  value={profile.profile_image_url}
                  onChange={(e) => setProfile({ ...profile, profile_image_url: e.target.value })}
                  placeholder="https://..."
                  className="flex-1 rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#B7F36B]/40 bg-[#B7F36B]/10 px-3 text-xs text-[#B7F36B]"
                >
                  <ImagePlus className="h-4 w-4" />
                  Pick
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-5 border-t border-[#F5F4EF]/10 pt-5 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Availability Status
              </label>
              <select
                value={profile.availability_status}
                onChange={(e) =>
                  setProfile({ ...profile, availability_status: e.target.value as AvailabilityKind })
                }
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              >
                <option value="available">Available (Green Pulse)</option>
                <option value="limited">Limited Availability (Amber)</option>
                <option value="booked">Currently Booked (Muted Red)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                Availability Badge Text
              </label>
              <input
                value={profile.availability_text}
                onChange={(e) => setProfile({ ...profile, availability_text: e.target.value })}
                className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-[#A3A7B0]">
                <input
                  type="checkbox"
                  checked={profile.show_availability}
                  onChange={(e) => setProfile({ ...profile, show_availability: e.target.checked })}
                />
                Show availability badge publicly
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
              Homepage Intro Summary
            </label>
            <textarea
              rows={3}
              value={profile.intro_summary}
              onChange={(e) => setProfile({ ...profile, intro_summary: e.target.value })}
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
              About Page Story
            </label>
            <textarea
              rows={5}
              value={profile.about_content}
              onChange={(e) => setProfile({ ...profile, about_content: e.target.value })}
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
              Design Philosophy Quote
            </label>
            <textarea
              rows={3}
              value={profile.design_philosophy}
              onChange={(e) => setProfile({ ...profile, design_philosophy: e.target.value })}
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2.5 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={handleSaveProfile}
            className="inline-flex items-center gap-2 rounded-full bg-[#B7F36B] px-7 py-3 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#111318]"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile Changes
          </button>
        </div>
      )}

      {/* TAB: EXPERIENCE */}
      {tab === 'experience' && (
        <div className="space-y-5">
          <div className="space-y-3">
            {initialExp.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-5"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#B7F36B]">
                    {exp.period_label}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold">
                    {exp.company} {exp.location ? `· ${exp.location}` : ''}
                  </h3>
                  <p className="text-xs text-[#A3A7B0]">{exp.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      await deleteExperienceAction(exp.id);
                      router.refresh();
                    })
                  }
                  className="text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h3 className="font-display text-base font-semibold text-[#B7F36B]">
              Add Experience Entry
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={newExp.company}
                onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                placeholder="Company name *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newExp.location}
                onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                placeholder="Location (Remote / Lahore)"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newExp.role}
                onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                placeholder="Role title *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newExp.period_label}
                onChange={(e) => setNewExp({ ...newExp, period_label: e.target.value })}
                placeholder="Period (e.g., Jan 2026 – Present) *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={3}
              value={newExp.highlights_text}
              onChange={(e) => setNewExp({ ...newExp, highlights_text: e.target.value })}
              placeholder="One responsibility bullet per line..."
              className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={isPending}
              onClick={handleAddExp}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 text-xs font-semibold text-[#111318]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </div>
        </div>
      )}

      {/* TAB: EDUCATION */}
      {tab === 'education' && (
        <div className="space-y-5">
          {initialEdu.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-5"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#B7F36B]">{edu.period_label}</p>
                <h3 className="mt-1 font-display text-lg font-semibold">{edu.degree}</h3>
                <p className="text-xs text-[#A3A7B0]">{edu.institution}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  startTransition(async () => {
                    await deleteEducationAction(edu.id);
                    router.refresh();
                  })
                }
                className="text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h3 className="font-display text-base font-semibold text-[#B7F36B]">Add Education</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={newEdu.degree}
                onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                placeholder="Degree *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newEdu.institution}
                onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                placeholder="Institution *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newEdu.period_label}
                onChange={(e) => setNewEdu({ ...newEdu, period_label: e.target.value })}
                placeholder="Period *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newEdu.location}
                onChange={(e) => setNewEdu({ ...newEdu, location: e.target.value })}
                placeholder="Location"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={handleAddEdu}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 text-xs font-semibold text-[#111318]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Education
            </button>
          </div>
        </div>
      )}

      {/* TAB: SKILLS */}
      {tab === 'skills' && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {initialSkills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-4"
              >
                <div>
                  <p className="font-display text-sm font-semibold">{skill.name}</p>
                  <p className="text-xs text-[#A3A7B0]">
                    {skill.proficiency} · {skill.proficiency_score}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      await deleteSkillAction(skill.id);
                      router.refresh();
                    })
                  }
                  className="text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h3 className="font-display text-base font-semibold text-[#B7F36B]">Add Skill</h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                placeholder="Skill name *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                placeholder="Category"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <select
                value={newSkill.proficiency}
                onChange={(e) =>
                  setNewSkill({ ...newSkill, proficiency: e.target.value as SkillLevel })
                }
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <input
                type="number"
                min={0}
                max={100}
                value={newSkill.proficiency_score}
                onChange={(e) =>
                  setNewSkill({ ...newSkill, proficiency_score: Number(e.target.value) })
                }
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={handleAddSkill}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 text-xs font-semibold text-[#111318]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Skill
            </button>
          </div>
        </div>
      )}

      {/* TAB: SOCIAL */}
      {tab === 'social' && (
        <div className="space-y-5">
          <div className="space-y-3">
            {initialSocial.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-4"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold">{s.platform}</p>
                  <p className="truncate text-xs text-[#A3A7B0]">{s.url}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      await deleteSocialLinkAction(s.id);
                      router.refresh();
                    })
                  }
                  className="text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-6">
            <h3 className="font-display text-base font-semibold text-[#B7F36B]">
              Add Social Link
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={newSocial.platform}
                onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
                placeholder="Platform (e.g., Behance) *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm"
              />
              <input
                value={newSocial.url}
                onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                placeholder="https://... *"
                className="rounded-md border border-[#F5F4EF]/12 bg-[#111318] px-3 py-2 text-sm sm:col-span-2"
              />
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={handleAddSocial}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B] px-5 py-2 text-xs font-semibold text-[#111318]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Social Link
            </button>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        accept="image"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => setProfile((p) => ({ ...p, profile_image_url: asset.url }))}
      />
    </div>
  );
}
