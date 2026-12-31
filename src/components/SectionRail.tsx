import { Moon, Sun } from 'lucide-react';

export interface RailSection {
  id: string;
  index: string;
  label: string;
}

interface SectionRailProps {
  sections: RailSection[];
  activeId: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function SectionRail({ sections, activeId, theme, onToggleTheme }: SectionRailProps) {
  return (
    <aside
      aria-label="Section navigation"
      className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex xl:right-6"
    >
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface/90 text-accent shadow-sm backdrop-blur-md transition-colors hover:border-accent hover:bg-surface-subtle"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      <div className="relative flex flex-col items-center gap-4 py-1">
        <div
          aria-hidden="true"
          className="absolute bottom-2 top-2 w-px bg-line"
        />
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-label={`Jump to ${section.label}`}
              aria-current={isActive ? 'true' : undefined}
              title={section.label}
              className="group relative flex items-center gap-2 py-0.5 pl-4"
            >
              <span
                className={`flex h-2.5 w-2.5 items-center justify-center rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'scale-125 border-accent bg-accent shadow-[0_0_10px_rgba(16,185,129,0.55)]'
                    : 'border-line bg-surface group-hover:border-accent/70'
                }`}
              />
              <span
                className={`font-mono text-[11px] tabular-nums transition-colors ${
                  isActive
                    ? 'font-medium text-accent'
                    : 'text-ink-muted group-hover:text-ink'
                }`}
              >
                {section.index}
              </span>
            </a>
          );
        })}
      </div>
    </aside>
  );
}
