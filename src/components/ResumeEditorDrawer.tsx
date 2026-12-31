import { ChangeEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { IMAGE_PRESETS } from '../data/defaultResume';
import { OWNER_EMAIL } from '../firebase';
import {
  ExperienceItem,
  ProjectArtworkVariant,
  ProjectCategory,
  ProjectItem,
  ResumeData,
} from '../types/resume';
import { compressImageFile } from '../utils/imageCompress';

interface ResumeEditorDrawerProps {
  open: boolean;
  data: ResumeData;
  saveState: 'saved' | 'error';
  user: User | null;
  isOwner: boolean;
  isPublishing: boolean;
  hasUnpublishedChanges: boolean;
  publishMessage: { type: 'success' | 'error'; text: string } | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onPublish: () => void;
  onChange: (next: ResumeData) => void;
  onReset: () => void;
  onClose: () => void;
}

type EditorTab = 'profile' | 'work' | 'experience' | 'skills' | 'data';

const TAB_ITEMS: { id: EditorTab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills & Edu' },
  { id: 'data', label: 'Data' },
];

const CATEGORIES: ProjectCategory[] = ['Product', 'Engineering', 'Design'];
const ARTWORK_VARIANTS: { value: ProjectArtworkVariant; label: string }[] = [
  { value: 'grid-architecture', label: 'Architecture Diagram' },
  { value: 'token-system', label: 'Token Grid' },
  { value: 'minimal-monograph', label: 'Typographic Card' },
];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function swapItems<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const temp = copy[index];
  copy[index] = copy[target];
  copy[target] = temp;
  return copy;
}

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-accent focus:outline-none';
const labelClass = 'mb-1 block text-xs font-medium text-ink-secondary';

export function ResumeEditorDrawer({
  open,
  data,
  saveState,
  user,
  isOwner,
  isPublishing,
  hasUnpublishedChanges,
  publishMessage,
  onSignIn,
  onSignOut,
  onPublish,
  onChange,
  onReset,
  onClose,
}: ResumeEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const updateProfile = (field: keyof ResumeData['profile'], value: string) => {
    onChange({ ...data, profile: { ...data.profile, [field]: value } });
  };

  const handleHeroUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await compressImageFile(file);
      updateProfile('heroImageUrl', url);
      setFeedback('Hero image compressed and updated. Click Publish Live to share it.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Image upload failed.');
    }
  };

  const handleProjectImageUpload = async (
    projectId: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await compressImageFile(file);
      onChange({
        ...data,
        projects: data.projects.map((p) => (p.id === projectId ? { ...p, imageUrl: url } : p)),
      });
      setFeedback('Project cover compressed and updated. Click Publish Live to share it.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Image upload failed.');
    }
  };

  const addProject = () => {
    const next: ProjectItem = {
      id: makeId('proj'),
      title: 'New Project',
      category: 'Product',
      year: String(new Date().getFullYear()),
      role: 'Product Engineer',
      client: 'Client or Organization',
      summary: 'Concise overview of what you designed or built.',
      challenge: 'Describe the core problem or constraint you solved.',
      outcome: 'Share a measurable result, adoption metric, or impact.',
      deliverables: ['Design', 'Frontend Engineering'],
      artworkVariant: 'minimal-monograph',
      featured: false,
    };
    onChange({ ...data, projects: [next, ...data.projects] });
  };

  const addExperience = () => {
    const next: ExperienceItem = {
      id: makeId('exp'),
      role: 'Software Engineer',
      company: 'Company Name',
      location: 'City / Remote',
      period: '2025 — Present',
      summary: 'Brief summary of your scope and core responsibilities.',
      highlights: ['Key shipped feature or measurable engineering outcome.'],
    };
    onChange({ ...data, experience: [next, ...data.experience] });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = data.profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume';
    link.href = url;
    link.download = `${safeName}-portfolio-resume.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback('Exported resume JSON backup.');
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ResumeData;
      if (!parsed?.profile?.name || !Array.isArray(parsed.experience)) {
        setFeedback('That JSON file does not match the portfolio resume format.');
        return;
      }
      onChange(parsed);
      setFeedback('Resume data imported successfully.');
    } catch {
      setFeedback('Could not parse the selected JSON file.');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-drawer-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-line bg-canvas shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-4">
          <div>
            <h2 id="editor-drawer-title" className="font-display text-base font-semibold text-ink">
              Edit Portfolio &amp; Resume
            </h2>
            <p className="text-xs text-ink-muted">
              {saveState === 'error'
                ? 'Local backup limit reached — keep images compact'
                : hasUnpublishedChanges
                  ? 'Draft preview active · publish to update live link'
                  : 'All edits match your live portfolio'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume editor"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cloud Publish / Owner Auth Bar */}
        <div className="border-b border-line bg-surface-subtle/70 px-5 py-3">
          {!user ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-secondary">
                Sign in with your Google account to publish changes live.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign in with Google
              </button>
            </div>
          ) : !isOwner ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-secondary">
                Signed in as <span className="font-medium text-ink">{user.email}</span>. Only{' '}
                {OWNER_EMAIL} can publish live updates.
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-canvas"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink">{user.email}</p>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-xs text-ink-muted transition-colors hover:text-ink"
                >
                  <LogOut className="h-3 w-3" aria-hidden="true" />
                  Sign out
                </button>
              </div>
              <button
                type="button"
                onClick={onPublish}
                disabled={isPublishing}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {isPublishing ? (
                  'Publishing...'
                ) : hasUnpublishedChanges ? (
                  'Publish Live'
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Published Live
                  </>
                )}
              </button>
            </div>
          )}

          {publishMessage ? (
            <p
              className={`mt-2 text-xs ${
                publishMessage.type === 'error'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {publishMessage.text}
            </p>
          ) : null}
        </div>

        {/* Tab navigation */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-line bg-surface px-5 py-2">
          {TAB_ITEMS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback(null);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-accent text-white'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {feedback ? (
          <div className="flex items-center justify-between border-b border-line bg-accent/10 px-5 py-2 text-xs text-ink">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-medium text-accent underline"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
          {activeTab === 'profile' ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    className={inputClass}
                    value={data.profile.name}
                    onChange={(e) => updateProfile('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="prof-role">Role / Title</label>
                  <input
                    id="prof-role"
                    className={inputClass}
                    value={data.profile.role}
                    onChange={(e) => updateProfile('role', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="prof-location">Location</label>
                  <input
                    id="prof-location"
                    className={inputClass}
                    value={data.profile.location}
                    onChange={(e) => updateProfile('location', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="prof-availability">Availability Note</label>
                  <input
                    id="prof-availability"
                    className={inputClass}
                    value={data.profile.availability}
                    onChange={(e) => updateProfile('availability', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="prof-headline">Hero Headline</label>
                <input
                  id="prof-headline"
                  className={inputClass}
                  value={data.profile.headline}
                  onChange={(e) => updateProfile('headline', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="prof-bio">Hero Bio</label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  className={inputClass}
                  value={data.profile.bio}
                  onChange={(e) => updateProfile('bio', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="prof-print-summary">
                  Printable Resume Summary
                </label>
                <textarea
                  id="prof-print-summary"
                  rows={3}
                  className={inputClass}
                  value={data.profile.summaryForPrint}
                  onChange={(e) => updateProfile('summaryForPrint', e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass} htmlFor="prof-email">Email</label>
                  <input
                    id="prof-email"
                    type="email"
                    className={inputClass}
                    value={data.profile.email}
                    onChange={(e) => updateProfile('email', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    className={inputClass}
                    value={data.profile.phone}
                    onChange={(e) => updateProfile('phone', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="prof-website">Website</label>
                  <input
                    id="prof-website"
                    className={inputClass}
                    value={data.profile.website}
                    onChange={(e) => updateProfile('website', e.target.value)}
                  />
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <p className="text-xs font-semibold text-ink">Hero Image / Portrait</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleHeroUpload}
                    />
                  </label>
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => updateProfile('heroImageUrl', preset.url)}
                      className={`rounded-lg px-2.5 py-2 text-xs transition-colors ${
                        data.profile.heroImageUrl === preset.url
                          ? 'bg-accent text-white hover:bg-accent-hover'
                          : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3">
                  <label className={labelClass} htmlFor="prof-caption">Image Caption</label>
                  <input
                    id="prof-caption"
                    className={inputClass}
                    value={data.profile.heroImageCaption}
                    onChange={(e) => updateProfile('heroImageCaption', e.target.value)}
                  />
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Key Metrics Strip</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.metrics.map((metric, idx) => (
                    <div key={metric.id} className="space-y-2 rounded-lg border border-line bg-surface p-3">
                      <input
                        className={inputClass}
                        aria-label={`Metric ${idx + 1} value`}
                        value={metric.value}
                        placeholder="Value"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            metrics: data.metrics.map((m) =>
                              m.id === metric.id ? { ...m, value: e.target.value } : m
                            ),
                          })
                        }
                      />
                      <input
                        className={inputClass}
                        aria-label={`Metric ${idx + 1} label`}
                        value={metric.label}
                        placeholder="Label"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            metrics: data.metrics.map((m) =>
                              m.id === metric.id ? { ...m, label: e.target.value } : m
                            ),
                          })
                        }
                      />
                      <input
                        className={inputClass}
                        aria-label={`Metric ${idx + 1} detail`}
                        value={metric.detail}
                        placeholder="Detail"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            metrics: data.metrics.map((m) =>
                              m.id === metric.id ? { ...m, detail: e.target.value } : m
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Social Links</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        socials: [
                          ...data.socials,
                          { id: makeId('soc'), label: 'Link', url: 'https://' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Link
                  </button>
                </div>
                <div className="space-y-2">
                  {data.socials.map((social) => (
                    <div key={social.id} className="flex items-center gap-2">
                      <input
                        className={`${inputClass} max-w-[120px]`}
                        value={social.label}
                        aria-label="Social link label"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            socials: data.socials.map((s) =>
                              s.id === social.id ? { ...s, label: e.target.value } : s
                            ),
                          })
                        }
                      />
                      <input
                        className={inputClass}
                        value={social.url}
                        aria-label="Social link URL"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            socials: data.socials.map((s) =>
                              s.id === social.id ? { ...s, url: e.target.value } : s
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${social.label}`}
                        onClick={() =>
                          onChange({
                            ...data,
                            socials: data.socials.filter((s) => s.id !== social.id),
                          })
                        }
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'work' ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-ink-muted">
                  Manage portfolio case studies displayed in the bento grid.
                </p>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Project
                </button>
              </div>

              {data.projects.map((project, index) => (
                <div key={project.id} className="space-y-3 rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-sm font-semibold text-ink">
                      {project.title}
                    </p>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label="Move project up"
                        onClick={() =>
                          onChange({ ...data, projects: swapItems(data.projects, index, -1) })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-surface-subtle disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === data.projects.length - 1}
                        aria-label="Move project down"
                        onClick={() =>
                          onChange({ ...data, projects: swapItems(data.projects, index, 1) })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-surface-subtle disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${project.title}`}
                        onClick={() =>
                          onChange({
                            ...data,
                            projects: data.projects.filter((p) => p.id !== project.id),
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={inputClass}
                      value={project.title}
                      placeholder="Project title"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id ? { ...p, title: e.target.value } : p
                          ),
                        })
                      }
                    />
                    <input
                      className={inputClass}
                      value={project.client}
                      placeholder="Client / Context"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id ? { ...p, client: e.target.value } : p
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      className={inputClass}
                      value={project.category}
                      onChange={(e) =>
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id
                              ? { ...p, category: e.target.value as ProjectCategory }
                              : p
                          ),
                        })
                      }
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <input
                      className={inputClass}
                      value={project.year}
                      placeholder="Year"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id ? { ...p, year: e.target.value } : p
                          ),
                        })
                      }
                    />
                    <input
                      className={inputClass}
                      value={project.role}
                      placeholder="Your role"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id ? { ...p, role: e.target.value } : p
                          ),
                        })
                      }
                    />
                  </div>

                  <textarea
                    rows={2}
                    className={inputClass}
                    value={project.summary}
                    placeholder="Summary"
                    onChange={(e) =>
                      onChange({
                        ...data,
                        projects: data.projects.map((p) =>
                          p.id === project.id ? { ...p, summary: e.target.value } : p
                        ),
                      })
                    }
                  />

                  <textarea
                    rows={2}
                    className={inputClass}
                    value={project.outcome}
                    placeholder="Key outcome / impact"
                    onChange={(e) =>
                      onChange({
                        ...data,
                        projects: data.projects.map((p) =>
                          p.id === project.id ? { ...p, outcome: e.target.value } : p
                        ),
                      })
                    }
                  />

                  <input
                    className={inputClass}
                    value={project.deliverables.join(', ')}
                    placeholder="Deliverables (comma-separated)"
                    onChange={(e) =>
                      onChange({
                        ...data,
                        projects: data.projects.map((p) =>
                          p.id === project.id
                            ? {
                                ...p,
                                deliverables: e.target.value
                                  .split(',')
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              }
                            : p
                        ),
                      })
                    }
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-subtle">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Upload Cover
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleProjectImageUpload(project.id, e)}
                      />
                    </label>
                    <select
                      className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                      value={project.imageUrl ? 'custom-photo' : (project.artworkVariant || 'grid-architecture')}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom-photo') return;
                        onChange({
                          ...data,
                          projects: data.projects.map((p) =>
                            p.id === project.id
                              ? {
                                  ...p,
                                  imageUrl: undefined,
                                  artworkVariant: val as ProjectArtworkVariant,
                                }
                              : p
                          ),
                        });
                      }}
                    >
                      {project.imageUrl ? <option value="custom-photo">Uploaded / Photo</option> : null}
                      {ARTWORK_VARIANTS.map((variant) => (
                        <option key={variant.value} value={variant.value}>{variant.label}</option>
                      ))}
                    </select>
                    <label className="ml-auto inline-flex items-center gap-2 text-xs text-ink-secondary">
                      <input
                        type="checkbox"
                        checked={project.featured}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            projects: data.projects.map((p) =>
                              p.id === project.id ? { ...p, featured: e.target.checked } : p
                            ),
                          })
                        }
                      />
                      Wide card
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === 'experience' ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-ink-muted">
                  Add roles in reverse chronological order.
                </p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Role
                </button>
              </div>

              {data.experience.map((item, index) => (
                <div key={item.id} className="space-y-3 rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-sm font-semibold text-ink">
                      {item.role}
                    </p>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label="Move role up"
                        onClick={() =>
                          onChange({ ...data, experience: swapItems(data.experience, index, -1) })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-surface-subtle disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === data.experience.length - 1}
                        aria-label="Move role down"
                        onClick={() =>
                          onChange({ ...data, experience: swapItems(data.experience, index, 1) })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-surface-subtle disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.role}`}
                        onClick={() =>
                          onChange({
                            ...data,
                            experience: data.experience.filter((e) => e.id !== item.id),
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={inputClass}
                      value={item.role}
                      placeholder="Role title"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          experience: data.experience.map((row) =>
                            row.id === item.id ? { ...row, role: e.target.value } : row
                          ),
                        })
                      }
                    />
                    <input
                      className={inputClass}
                      value={item.company}
                      placeholder="Company"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          experience: data.experience.map((row) =>
                            row.id === item.id ? { ...row, company: e.target.value } : row
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={inputClass}
                      value={item.period}
                      placeholder="2024 — Present"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          experience: data.experience.map((row) =>
                            row.id === item.id ? { ...row, period: e.target.value } : row
                          ),
                        })
                      }
                    />
                    <input
                      className={inputClass}
                      value={item.location}
                      placeholder="Location"
                      onChange={(e) =>
                        onChange({
                          ...data,
                          experience: data.experience.map((row) =>
                            row.id === item.id ? { ...row, location: e.target.value } : row
                          ),
                        })
                      }
                    />
                  </div>

                  <textarea
                    rows={2}
                    className={inputClass}
                    value={item.summary}
                    placeholder="Role summary"
                    onChange={(e) =>
                      onChange({
                        ...data,
                        experience: data.experience.map((row) =>
                          row.id === item.id ? { ...row, summary: e.target.value } : row
                        ),
                      })
                    }
                  />

                  <div>
                    <label className={labelClass}>Highlights (one bullet per line)</label>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={item.highlights.join('\n')}
                      onChange={(e) =>
                        onChange({
                          ...data,
                          experience: data.experience.map((row) =>
                            row.id === item.id
                              ? {
                                  ...row,
                                  highlights: e.target.value.split('\n').filter((line) => line.trim()),
                                }
                              : row
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === 'skills' ? (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Skill Groups</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        skillGroups: [
                          ...data.skillGroups,
                          { id: makeId('sk'), title: 'New Category', items: ['Skill A', 'Skill B'] },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Group
                  </button>
                </div>
                <div className="space-y-3">
                  {data.skillGroups.map((group) => (
                    <div key={group.id} className="space-y-2 rounded-xl border border-line bg-surface p-4">
                      <div className="flex items-center gap-2">
                        <input
                          className={inputClass}
                          value={group.title}
                          onChange={(e) =>
                            onChange({
                              ...data,
                              skillGroups: data.skillGroups.map((g) =>
                                g.id === group.id ? { ...g, title: e.target.value } : g
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          aria-label={`Delete ${group.title}`}
                          onClick={() =>
                            onChange({
                              ...data,
                              skillGroups: data.skillGroups.filter((g) => g.id !== group.id),
                            })
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        className={inputClass}
                        value={group.items.join(', ')}
                        placeholder="Comma-separated skills"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            skillGroups: data.skillGroups.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    items: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : g
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Education</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        education: [
                          {
                            id: makeId('edu'),
                            degree: 'Degree or Program',
                            institution: 'Institution Name',
                            year: '2024',
                            location: 'City',
                            detail: '',
                          },
                          ...data.education,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Education
                  </button>
                </div>
                <div className="space-y-3">
                  {data.education.map((edu) => (
                    <div key={edu.id} className="space-y-2 rounded-xl border border-line bg-surface p-4">
                      <div className="flex items-center gap-2">
                        <input
                          className={inputClass}
                          value={edu.degree}
                          onChange={(e) =>
                            onChange({
                              ...data,
                              education: data.education.map((row) =>
                                row.id === edu.id ? { ...row, degree: e.target.value } : row
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          aria-label={`Delete ${edu.degree}`}
                          onClick={() =>
                            onChange({
                              ...data,
                              education: data.education.filter((row) => row.id !== edu.id),
                            })
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          className={inputClass}
                          value={edu.institution}
                          placeholder="Institution"
                          onChange={(e) =>
                            onChange({
                              ...data,
                              education: data.education.map((row) =>
                                row.id === edu.id ? { ...row, institution: e.target.value } : row
                              ),
                            })
                          }
                        />
                        <input
                          className={inputClass}
                          value={edu.year}
                          placeholder="Year"
                          onChange={(e) =>
                            onChange({
                              ...data,
                              education: data.education.map((row) =>
                                row.id === edu.id ? { ...row, year: e.target.value } : row
                              ),
                            })
                          }
                        />
                      </div>
                      <input
                        className={inputClass}
                        value={edu.detail}
                        placeholder="Coursework or honors"
                        onChange={(e) =>
                          onChange({
                            ...data,
                            education: data.education.map((row) =>
                              row.id === edu.id ? { ...row, detail: e.target.value } : row
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Certifications</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        certifications: [
                          ...data.certifications,
                          { id: makeId('cert'), name: 'Certification Title', issuer: 'Issuer', year: '2026' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Certificate
                  </button>
                </div>
                <div className="space-y-2">
                  {data.certifications.map((cert) => (
                    <div key={cert.id} className="grid grid-cols-12 gap-2">
                      <input
                        className={`${inputClass} col-span-5`}
                        value={cert.name}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            certifications: data.certifications.map((c) =>
                              c.id === cert.id ? { ...c, name: e.target.value } : c
                            ),
                          })
                        }
                      />
                      <input
                        className={`${inputClass} col-span-4`}
                        value={cert.issuer}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            certifications: data.certifications.map((c) =>
                              c.id === cert.id ? { ...c, issuer: e.target.value } : c
                            ),
                          })
                        }
                      />
                      <input
                        className={`${inputClass} col-span-2`}
                        value={cert.year}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            certifications: data.certifications.map((c) =>
                              c.id === cert.id ? { ...c, year: e.target.value } : c
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Delete ${cert.name}`}
                        onClick={() =>
                          onChange({
                            ...data,
                            certifications: data.certifications.filter((c) => c.id !== cert.id),
                          })
                        }
                        className="col-span-1 inline-flex items-center justify-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'data' ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-display text-sm font-semibold text-ink">Backup &amp; Portability</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Export your portfolio content as a JSON file to keep a backup or move it to another device.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export JSON
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Import JSON
                    <input
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={handleImportJson}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-display text-sm font-semibold text-ink">Reset Template</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Restore the default sample portfolio and clear any locally saved edits.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-red-300 hover:text-red-600"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset to Defaults
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onReset();
                          setConfirmReset(false);
                          setFeedback('Default template restored.');
                        }}
                        className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-xs font-medium text-ink-secondary hover:text-ink"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
