import { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { ResumeData } from '../types/resume';

interface PrintResumeModalProps {
  open: boolean;
  data: ResumeData;
  onClose: () => void;
}

type PrintTemplate = 'editorial' | 'classic';

export function PrintResumeModal({ open, data, onClose }: PrintResumeModalProps) {
  const [template, setTemplate] = useState<PrintTemplate>('editorial');

  useEffect(() => {
    if (!open) return;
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

  const { profile, experience, projects, skillGroups, education, certifications, socials } = data;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-cv-title"
    >
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950 px-5 py-3 text-white sm:px-8">
        <div className="flex items-center gap-4">
          <h2 id="print-cv-title" className="font-display text-sm font-semibold">
            Resume Preview
          </h2>
          <div className="flex items-center gap-1 rounded-lg bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setTemplate('editorial')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                template === 'editorial'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Editorial
            </button>
            <button
              type="button"
              onClick={() => setTemplate('classic')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                template === 'classic'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Classic ATS
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable paper preview */}
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <article
          id="printable-resume-sheet"
          className="mx-auto w-full max-w-[820px] rounded-xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-xl sm:p-12"
        >
          {template === 'editorial' ? (
            <div className="space-y-8">
              <header className="border-b border-zinc-900 pb-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900">
                      {profile.name}
                    </h1>
                    <p className="mt-1 font-serif text-lg text-zinc-600">{profile.role}</p>
                  </div>
                  <div className="space-y-1 text-sm text-zinc-600 sm:text-right">
                    <p>{profile.email}</p>
                    <p className="font-mono text-xs tabular-nums">
                      {[profile.phone, profile.location].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {[profile.website, ...socials.map((s) => s.label)].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-600">
                  {profile.summaryForPrint || profile.bio}
                </p>
              </header>

              <section className="space-y-5">
                <h2 className="border-b border-zinc-200 pb-2 font-display text-sm font-semibold text-zinc-900">
                  Experience
                </h2>
                <div className="space-y-5">
                  {experience.map((item) => (
                    <div key={item.id} className="print-break-inside-avoid grid gap-2 sm:grid-cols-12 sm:gap-6">
                      <div className="sm:col-span-3">
                        <p className="font-mono text-xs text-zinc-500 tabular-nums">{item.period}</p>
                        <p className="mt-0.5 text-xs text-zinc-500">{item.location}</p>
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-display text-base font-semibold text-zinc-900">
                          {item.role} · <span className="font-medium text-zinc-600">{item.company}</span>
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600">{item.summary}</p>
                        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-zinc-600">
                          {item.highlights.map((bullet, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span aria-hidden="true" className="text-zinc-400">–</span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="border-b border-zinc-200 pb-2 font-display text-sm font-semibold text-zinc-900">
                  Selected Projects
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {projects.slice(0, 4).map((project) => (
                    <div key={project.id} className="print-break-inside-avoid">
                      <p className="text-sm font-semibold text-zinc-900">
                        {project.title}{' '}
                        <span className="font-mono text-xs font-normal text-zinc-500 tabular-nums">
                          ({project.year})
                        </span>
                      </p>
                      <p className="text-xs text-zinc-500">{project.role}</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600">{project.outcome}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="grid gap-8 sm:grid-cols-2">
                <section className="print-break-inside-avoid space-y-3">
                  <h2 className="border-b border-zinc-200 pb-2 font-display text-sm font-semibold text-zinc-900">
                    Skills
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    {skillGroups.map((group) => (
                      <div key={group.id}>
                        <span className="font-semibold text-zinc-900">{group.title}: </span>
                        <span className="text-zinc-600">{group.items.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="print-break-inside-avoid space-y-3">
                  <h2 className="border-b border-zinc-200 pb-2 font-display text-sm font-semibold text-zinc-900">
                    Education &amp; Certifications
                  </h2>
                  <div className="space-y-3 text-xs">
                    {education.map((edu) => (
                      <div key={edu.id}>
                        <p className="font-semibold text-zinc-900">{edu.degree}</p>
                        <p className="text-zinc-600">
                          {edu.institution} · <span className="font-mono tabular-nums">{edu.year}</span>
                        </p>
                      </div>
                    ))}
                    {certifications.length > 0 ? (
                      <div className="pt-1 text-zinc-600">
                        {certifications.map((cert) => (
                          <p key={cert.id}>
                            {cert.name} · {cert.issuer} ({cert.year})
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            /* Classic ATS Single-Column Layout */
            <div className="space-y-6 font-sans text-zinc-900">
              <header className="text-center">
                <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
                <p className="mt-1 text-sm text-zinc-700">{profile.role}</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {[profile.email, profile.phone, profile.location, profile.website]
                    .filter(Boolean)
                    .join(' | ')}
                </p>
              </header>

              <section>
                <h2 className="border-b border-zinc-900 pb-1 text-xs font-bold tracking-wide text-zinc-900">
                  Professional Summary
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-zinc-800">
                  {profile.summaryForPrint || profile.bio}
                </p>
              </section>

              <section>
                <h2 className="border-b border-zinc-900 pb-1 text-xs font-bold tracking-wide text-zinc-900">
                  Experience
                </h2>
                <div className="mt-3 space-y-4">
                  {experience.map((item) => (
                    <div key={item.id} className="print-break-inside-avoid">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900">
                          {item.role} — {item.company}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-600 tabular-nums">
                          {item.period} | {item.location}
                        </p>
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-800">
                        {item.highlights.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="border-b border-zinc-900 pb-1 text-xs font-bold tracking-wide text-zinc-900">
                  Projects
                </h2>
                <div className="mt-3 space-y-2.5">
                  {projects.map((project) => (
                    <div key={project.id} className="print-break-inside-avoid">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900">
                          {project.title} ({project.role})
                        </p>
                        <p className="font-mono text-[11px] text-zinc-600 tabular-nums">{project.year}</p>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-800">{project.outcome}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="print-break-inside-avoid">
                <h2 className="border-b border-zinc-900 pb-1 text-xs font-bold tracking-wide text-zinc-900">
                  Education
                </h2>
                <div className="mt-2.5 space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900">{edu.degree}</p>
                        <p className="font-mono text-[11px] text-zinc-600 tabular-nums">{edu.year}</p>
                      </div>
                      <p className="text-xs text-zinc-700">
                        {edu.institution}, {edu.location}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="print-break-inside-avoid">
                <h2 className="border-b border-zinc-900 pb-1 text-xs font-bold tracking-wide text-zinc-900">
                  Technical Skills
                </h2>
                <div className="mt-2 space-y-1 text-xs text-zinc-800">
                  {skillGroups.map((group) => (
                    <p key={group.id}>
                      <span className="font-bold">{group.title}: </span>
                      {group.items.join(', ')}
                    </p>
                  ))}
                </div>
              </section>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
