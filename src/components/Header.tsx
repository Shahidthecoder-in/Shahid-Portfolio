import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  activeSection: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onDownloadPdf: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Header({
  brandName,
  activeSection,
  theme,
  onToggleTheme,
  onDownloadPdf,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shortWordmark = (brandName.trim().split(/\s+/)[0] || 'Portfolio').toUpperCase();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Single-element geometric brand wordmark */}
        <a
          href="#home"
          className="whitespace-nowrap shrink-0 font-display text-lg font-extrabold tracking-tight text-ink transition-colors hover:text-accent"
        >
          {shortWordmark}
          <span className="text-accent">.</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'true' : undefined}
                className={`whitespace-nowrap shrink-0 border-b py-1 transition-colors ${
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-ink-secondary hover:border-accent/60 hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            className="hidden whitespace-nowrap shrink-0 rounded-lg border border-accent/40 bg-accent/12 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-white sm:inline-flex"
          >
            Download CV
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-accent transition-colors hover:bg-surface-subtle md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-line bg-surface px-5 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onToggleTheme}
              className="mt-1 flex min-h-[44px] items-center justify-between rounded-lg border border-line px-3 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
            >
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-accent" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onDownloadPdf();
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:hidden"
            >
              Download CV
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
