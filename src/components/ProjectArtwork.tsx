import { ProjectItem } from '../types/resume';
import { SafeImage } from './SafeImage';

interface ProjectArtworkProps {
  project: ProjectItem;
  className?: string;
}

function GridArchitectureDiagram({ title }: { title: string }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-zinc-950 p-6 text-zinc-100 sm:p-8"
      role="img"
      aria-label={`Architectural pipeline diagram for ${title}`}
    >
      <svg
        viewBox="0 0 640 320"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <pattern id="atlas-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="320" fill="url(#atlas-grid)" />

        <path
          d="M 88 160 H 196 M 292 160 H 370 M 466 112 H 536 M 466 208 H 536"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M 370 160 C 400 160, 396 112, 424 112 H 466 M 370 160 C 400 160, 396 208, 424 208 H 466"
          stroke="#10b981"
          strokeWidth="2"
          fill="none"
        />

        <rect x="36" y="128" width="52" height="64" rx="8" fill="#0d1e1a" stroke="rgba(255,255,255,0.22)" />
        <line x1="48" y1="150" x2="76" y2="150" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
        <line x1="48" y1="162" x2="68" y2="162" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
        <line x1="48" y1="174" x2="72" y2="174" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />

        <rect x="196" y="108" width="96" height="104" rx="10" fill="#0d1e1a" stroke="rgba(255,255,255,0.32)" />
        <rect x="212" y="126" width="64" height="10" rx="2" fill="#10b981" />
        <rect x="212" y="148" width="48" height="6" rx="1.5" fill="rgba(255,255,255,0.4)" />
        <rect x="212" y="162" width="58" height="6" rx="1.5" fill="rgba(255,255,255,0.22)" />
        <rect x="212" y="176" width="42" height="6" rx="1.5" fill="rgba(255,255,255,0.22)" />
        <rect x="212" y="190" width="52" height="6" rx="1.5" fill="rgba(255,255,255,0.16)" />

        <circle cx="370" cy="160" r="9" fill="#10b981" />
        <circle cx="370" cy="160" r="18" fill="none" stroke="rgba(16,185,129,0.38)" strokeWidth="1.5" />

        <rect x="424" y="84" width="42" height="56" rx="6" fill="#0d1e1a" stroke="rgba(255,255,255,0.26)" />
        <rect x="424" y="180" width="42" height="56" rx="6" fill="#0d1e1a" stroke="rgba(255,255,255,0.26)" />

        <rect x="536" y="76" width="70" height="72" rx="8" fill="#0d1e1a" stroke="#10b981" strokeWidth="1.5" />
        <path d="M 554 112 L 566 124 L 588 100" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        <rect x="536" y="172" width="70" height="72" rx="8" fill="#0d1e1a" stroke="rgba(255,255,255,0.24)" />
        <line x1="552" y1="196" x2="590" y2="196" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
        <line x1="552" y1="210" x2="582" y2="210" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
        <line x1="552" y1="224" x2="574" y2="224" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />

        <text x="36" y="276" fill="rgba(255,255,255,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="11">
          Source
        </text>
        <text x="196" y="276" fill="rgba(255,255,255,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="11">
          Build &amp; Check
        </text>
        <text x="536" y="276" fill="rgba(255,255,255,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="11">
          Release
        </text>
      </svg>
    </div>
  );
}

function TokenSystemDiagram({ title }: { title: string }) {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-surface-subtle p-8"
      role="img"
      aria-label={`Design token scale graphic for ${title}`}
    >
      <div className="grid w-full max-w-sm grid-cols-4 gap-3">
        <div className="col-span-2 aspect-square rounded-xl bg-zinc-950 ring-1 ring-emerald-500/20" />
        <div className="col-span-1 aspect-square rounded-xl bg-emerald-500" />
        <div className="col-span-1 aspect-square rounded-xl border border-line bg-surface" />
        <div className="col-span-1 h-16 rounded-xl bg-sky-500/70" />
        <div className="col-span-3 h-16 rounded-xl border border-line bg-surface" />
      </div>
    </div>
  );
}

export function ProjectArtwork({ project, className = '' }: ProjectArtworkProps) {
  if (project.imageUrl) {
    return (
      <SafeImage
        src={project.imageUrl}
        alt={`${project.title} showcase visual`}
        className={`h-full w-full object-cover ${className}`}
        fallbackTitle={project.title}
        fallbackSubtitle={`${project.category} · ${project.year}`}
      />
    );
  }

  if (project.artworkVariant === 'token-system') {
    return <TokenSystemDiagram title={project.title} />;
  }

  if (project.artworkVariant === 'minimal-monograph') {
    return (
      <div className={`flex h-full w-full flex-col justify-between bg-surface-subtle p-8 ${className}`}>
        <span className="font-mono text-xs text-accent tabular-nums">{project.year}</span>
        <div>
          <p className="font-serif text-2xl font-medium tracking-tight text-ink">
            {project.title}
          </p>
          <p className="mt-2 text-xs text-ink-muted">{project.client}</p>
        </div>
      </div>
    );
  }

  return <GridArchitectureDiagram title={project.title} />;
}
