import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ProjectItem } from '../types/resume';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectModal({
  project,
  projects,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const currentIndex = projects.findIndex((item) => item.id === project.id);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && projects.length > 1) {
        const next = projects[(currentIndex + 1) % projects.length];
        onSelectProject(next);
      } else if (event.key === 'ArrowLeft' && projects.length > 1) {
        const prev = projects[(currentIndex - 1 + projects.length) % projects.length];
        onSelectProject(prev);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, projects, onClose, onSelectProject]);

  if (!project) return null;

  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
            <span className="truncate">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden truncate sm:inline">{project.role}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="aspect-[16/9] w-full bg-surface-subtle">
            <ProjectArtwork project={project} />
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm text-ink-muted">{project.client}</p>
                <h2
                  id="project-modal-title"
                  className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
                >
                  {project.title}
                </h2>
              </div>

              {(project.liveUrl || project.repoUrl) ? (
                <div className="flex shrink-0 items-center gap-4">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      View Live
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
                    >
                      Source Code
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-8 grid gap-8 md:grid-cols-12">
              <div className="space-y-6 md:col-span-8">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Overview</h3>
                  <p className="mt-2 text-base leading-relaxed text-ink-secondary">
                    {project.summary}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">Challenge</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {project.challenge}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">Outcome</h3>
                  <p className="mt-2 font-serif text-lg leading-relaxed text-ink">
                    {project.outcome}
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 md:border-l md:border-line md:pl-8">
                <h3 className="text-sm font-semibold text-ink">Deliverables</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                  {project.deliverables.map((item) => (
                    <li key={item} className="border-b border-line/70 pb-2 last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {projects.length > 1 ? (
          <div className="flex items-center justify-between border-t border-line bg-canvas px-6 py-3">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[140px] truncate sm:max-w-[220px]">{prevProject.title}</span>
            </button>
            <span className="hidden font-mono text-xs text-ink-muted tabular-nums sm:inline">
              {currentIndex + 1} / {projects.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              <span className="max-w-[140px] truncate sm:max-w-[220px]">{nextProject.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
