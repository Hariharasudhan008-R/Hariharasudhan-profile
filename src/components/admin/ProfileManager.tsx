import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Plus, Save, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType, formatReadableError, logActivity } from '../../lib/firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import type { AboutData, EducationItem, ExperienceItem, ProfileData } from '../../types/portfolio';
import { useToast } from '../common/Toast';
import { AiWriteButton, ConfirmModal, Field, inputClass, MediaUploadField } from './AdminUI';

export function ProfileManager() {
  const { data } = usePortfolio();
  const { notify } = useToast();

  const [profile, setProfile] = useState<ProfileData>(data.profile);
  const [about, setAbout] = useState<AboutData>(data.about);
  const [saving, setSaving] = useState(false);

  const [eduDraft, setEduDraft] = useState<Partial<EducationItem> | null>(null);
  const [expDraft, setExpDraft] = useState<(Partial<ExperienceItem> & { highlightsText?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'edu' | 'exp'; id: string; label: string } | null>(null);

  useEffect(() => {
    setProfile(data.profile);
  }, [data.profile]);

  useEffect(() => {
    setAbout(data.about);
  }, [data.about]);

  const saveProfileAndAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { updatedAt: _p, ...pRest } = profile;
      const { updatedAt: _a, ...aRest } = about;
      await setDoc(doc(db, 'profiles', 'main'), {
        ...pRest,
        fullName: pRest.fullName.trim().slice(0, 120),
        title: pRest.title.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'about_content', 'main'), {
        ...aRest,
        narrative: aRest.narrative.trim().slice(0, 5000),
        personalInfo: (aRest.personalInfo || []).slice(0, 12),
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'profile', 'Updated profile, biography, and contact information');
      notify('Profile & About content saved live.', 'success');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'profiles/main');
      } catch (w) {
        notify(formatReadableError(w), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const saveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduDraft?.degree?.trim() || !eduDraft?.institution?.trim()) {
      notify('Degree and institution are required.', 'error');
      return;
    }
    try {
      const payload = {
        degree: eduDraft.degree.trim().slice(0, 180),
        institution: eduDraft.institution.trim().slice(0, 180),
        period: (eduDraft.period || '').trim().slice(0, 60),
        location: (eduDraft.location || '').trim().slice(0, 120),
        description: (eduDraft.description || '').trim().slice(0, 1000),
        order: typeof eduDraft.order === 'number' ? eduDraft.order : data.education.length,
        updatedAt: serverTimestamp(),
      };
      if (eduDraft.id) {
        await setDoc(doc(db, 'education', eduDraft.id), payload);
        await logActivity('update', 'education', `Updated education: ${payload.degree}`);
      } else {
        await addDoc(collection(db, 'education'), payload);
        await logActivity('create', 'education', `Added education: ${payload.degree}`);
      }
      setEduDraft(null);
      notify('Education entry saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const saveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDraft?.role?.trim() || !expDraft?.company?.trim()) {
      notify('Role and company are required.', 'error');
      return;
    }
    try {
      const highlights = (expDraft.highlightsText || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 10);
      const payload = {
        role: expDraft.role.trim().slice(0, 160),
        company: expDraft.company.trim().slice(0, 160),
        period: (expDraft.period || '').trim().slice(0, 60),
        location: (expDraft.location || '').trim().slice(0, 120),
        highlights,
        order: typeof expDraft.order === 'number' ? expDraft.order : data.experience.length,
        updatedAt: serverTimestamp(),
      };
      if (expDraft.id) {
        await setDoc(doc(db, 'experience', expDraft.id), payload);
        await logActivity('update', 'experience', `Updated role: ${payload.role}`);
      } else {
        await addDoc(collection(db, 'experience'), payload);
        await logActivity('create', 'experience', `Added role: ${payload.role}`);
      }
      setExpDraft(null);
      notify('Experience entry saved.', 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const col = deleteTarget.kind === 'edu' ? 'education' : 'experience';
      await deleteDoc(doc(db, col, deleteTarget.id));
      await logActivity('delete', col, `Deleted ${deleteTarget.label}`);
      notify(`Deleted ${deleteTarget.label}`, 'success');
    } catch (err) {
      notify(formatReadableError(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={saveProfileAndAbout} className="rounded-xl border border-line bg-surface p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <div>
            <h2 className="font-display text-lg font-semibold">Profile &amp; Biography</h2>
            <p className="text-xs text-ink-muted">Updates sync live to the Hero, About, Resume, and Contact sections.</p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <MediaUploadField
          label="Profile Photo"
          url={profile.avatarUrl}
          mediaId={profile.avatarMediaId}
          onChange={({ url, mediaId }) => setProfile((prev) => ({ ...prev, avatarUrl: url, avatarMediaId: mediaId }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name">
            <input
              type="text"
              required
              maxLength={120}
              value={profile.fullName}
              onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label="Professional Title">
            <input
              type="text"
              required
              maxLength={160}
              value={profile.title}
              onChange={(e) => setProfile((p) => ({ ...p, title: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label="Location">
            <input
              type="text"
              maxLength={120}
              value={profile.location}
              onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label="Contact Email">
            <input
              type="email"
              maxLength={160}
              value={profile.email}
              onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label="Phone">
            <input
              type="text"
              maxLength={40}
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label="Website URL">
            <input
              type="url"
              maxLength={300}
              value={profile.website}
              onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Field label="Academic Track">
            <input
              type="text"
              maxLength={24}
              value={profile.yearsExperience}
              onChange={(e) => setProfile((p) => ({ ...p, yearsExperience: e.target.value }))}
              className={`${inputClass} font-mono-tabular`}
            />
          </Field>
          <Field label="Core Skills">
            <input
              type="text"
              maxLength={24}
              value={profile.shippedProducts}
              onChange={(e) => setProfile((p) => ({ ...p, shippedProducts: e.target.value }))}
              className={`${inputClass} font-mono-tabular`}
            />
          </Field>
          <Field label="Featured Project">
            <input
              type="text"
              maxLength={24}
              value={profile.systemsUptime}
              onChange={(e) => setProfile((p) => ({ ...p, systemsUptime: e.target.value }))}
              className={`${inputClass} font-mono-tabular`}
            />
          </Field>
          <Field label="Career Goal">
            <input
              type="text"
              maxLength={24}
              value={profile.openSourceStars}
              onChange={(e) => setProfile((p) => ({ ...p, openSourceStars: e.target.value }))}
              className={`${inputClass} font-mono-tabular`}
            />
          </Field>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-ink-muted">About Heading</label>
          </div>
          <input
            type="text"
            maxLength={160}
            value={about.heading}
            onChange={(e) => setAbout((a) => ({ ...a, heading: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-ink-muted">Biography Narrative</label>
            <AiWriteButton
              fieldType="bio"
              currentText={about.narrative}
              context={`${profile.fullName}, ${profile.title}`}
              onApply={(text) => {
                setAbout((a) => ({ ...a, narrative: text }));
                setProfile((p) => ({ ...p, bio: text }));
              }}
            />
          </div>
          <textarea
            rows={5}
            maxLength={5000}
            value={about.narrative}
            onChange={(e) => {
              setAbout((a) => ({ ...a, narrative: e.target.value }));
              setProfile((p) => ({ ...p, bio: e.target.value }));
            }}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-ink-muted">Career Objectives</label>
            <AiWriteButton
              fieldType="career_objectives"
              currentText={profile.careerObjectives}
              context={profile.title}
              onApply={(text) => setProfile((p) => ({ ...p, careerObjectives: text }))}
            />
          </div>
          <textarea
            rows={3}
            maxLength={2000}
            value={profile.careerObjectives}
            onChange={(e) => setProfile((p) => ({ ...p, careerObjectives: e.target.value }))}
            className={inputClass}
          />
        </div>

        {/* Personal Info rows */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink">Personal Info Rows</span>
            <button
              type="button"
              onClick={() =>
                setAbout((a) => ({
                  ...a,
                  personalInfo: [...(a.personalInfo || []), { label: '', value: '' }].slice(0, 12),
                }))
              }
              className="inline-flex items-center gap-1 text-xs text-accent hover:opacity-80"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>
          </div>
          <div className="space-y-2">
            {(about.personalInfo || []).map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      personalInfo: a.personalInfo.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)),
                    }))
                  }
                  placeholder="Label"
                  className={`${inputClass} col-span-4`}
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      personalInfo: a.personalInfo.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r)),
                    }))
                  }
                  placeholder="Value"
                  className={`${inputClass} col-span-7`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setAbout((a) => ({
                      ...a,
                      personalInfo: a.personalInfo.filter((_, i) => i !== idx),
                    }))
                  }
                  className="col-span-1 flex justify-center text-ink-subtle hover:text-rose-500"
                  aria-label="Remove row"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Experience Management */}
      <div className="rounded-xl border border-line bg-surface p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Experience</h2>
          <button
            type="button"
            onClick={() =>
              setExpDraft({ role: '', company: '', period: '', location: '', highlightsText: '', order: data.experience.length })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-muted border border-line text-xs font-medium text-ink hover:bg-canvas"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Experience
          </button>
        </div>

        <div className="divide-y divide-line border-t border-line">
          {data.experience.map((exp) => (
            <div key={exp.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">
                  {exp.role} <span className="font-normal text-ink-muted">· {exp.company}</span>
                </p>
                <p className="text-xs font-mono-tabular text-ink-subtle">{exp.period} · {exp.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpDraft({ ...exp, highlightsText: exp.highlights.join('\n') })}
                  className="px-3 py-1.5 rounded-md border border-line text-xs text-ink-muted hover:text-ink"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ kind: 'exp', id: exp.id, label: exp.role })}
                  className="p-1.5 text-ink-subtle hover:text-rose-500"
                  aria-label="Delete experience"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {expDraft && (
          <form onSubmit={saveExp} className="p-5 rounded-xl border border-line bg-canvas space-y-4">
            <h3 className="text-sm font-semibold">{expDraft.id ? 'Edit Experience' : 'New Experience'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Role">
                <input required value={expDraft.role || ''} onChange={(e) => setExpDraft((d) => ({ ...d, role: e.target.value }))} className={inputClass} />
              </Field>
              <Field label="Company">
                <input required value={expDraft.company || ''} onChange={(e) => setExpDraft((d) => ({ ...d, company: e.target.value }))} className={inputClass} />
              </Field>
              <Field label="Period">
                <input value={expDraft.period || ''} onChange={(e) => setExpDraft((d) => ({ ...d, period: e.target.value }))} placeholder="2022 — Present" className={inputClass} />
              </Field>
              <Field label="Location">
                <input value={expDraft.location || ''} onChange={(e) => setExpDraft((d) => ({ ...d, location: e.target.value }))} className={inputClass} />
              </Field>
            </div>
            <Field label="Highlights (one bullet per line)">
              <textarea rows={4} value={expDraft.highlightsText || ''} onChange={(e) => setExpDraft((d) => ({ ...d, highlightsText: e.target.value }))} className={inputClass} />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setExpDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Experience</button>
            </div>
          </form>
        )}
      </div>

      {/* Education Management */}
      <div className="rounded-xl border border-line bg-surface p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Education</h2>
          <button
            type="button"
            onClick={() =>
              setEduDraft({ degree: '', institution: '', period: '', location: '', description: '', order: data.education.length })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-muted border border-line text-xs font-medium text-ink hover:bg-canvas"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Education
          </button>
        </div>

        <div className="divide-y divide-line border-t border-line">
          {data.education.map((edu) => (
            <div key={edu.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">{edu.degree}</p>
                <p className="text-xs text-ink-subtle">{edu.institution} · {edu.period}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEduDraft(edu)}
                  className="px-3 py-1.5 rounded-md border border-line text-xs text-ink-muted hover:text-ink"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ kind: 'edu', id: edu.id, label: edu.degree })}
                  className="p-1.5 text-ink-subtle hover:text-rose-500"
                  aria-label="Delete education"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {eduDraft && (
          <form onSubmit={saveEdu} className="p-5 rounded-xl border border-line bg-canvas space-y-4">
            <h3 className="text-sm font-semibold">{eduDraft.id ? 'Edit Education' : 'New Education'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Degree / Program">
                <input required value={eduDraft.degree || ''} onChange={(e) => setEduDraft((d) => ({ ...d, degree: e.target.value }))} className={inputClass} />
              </Field>
              <Field label="Institution">
                <input required value={eduDraft.institution || ''} onChange={(e) => setEduDraft((d) => ({ ...d, institution: e.target.value }))} className={inputClass} />
              </Field>
              <Field label="Period">
                <input value={eduDraft.period || ''} onChange={(e) => setEduDraft((d) => ({ ...d, period: e.target.value }))} className={inputClass} />
              </Field>
              <Field label="Location">
                <input value={eduDraft.location || ''} onChange={(e) => setEduDraft((d) => ({ ...d, location: e.target.value }))} className={inputClass} />
              </Field>
            </div>
            <Field label="Description">
              <textarea rows={2} value={eduDraft.description || ''} onChange={(e) => setEduDraft((d) => ({ ...d, description: e.target.value }))} className={inputClass} />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEduDraft(null)} className="px-4 py-2 rounded-lg border border-line text-xs text-ink-muted">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold">Save Education</button>
            </div>
          </form>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.label || 'entry'}?`}
        description="This removes the record permanently from your portfolio database."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
