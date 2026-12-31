import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowUpRight,
  Download,
  Pencil,
  Phone,
} from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { Header } from './components/Header';
import { PrintResumeModal } from './components/PrintResumeModal';
import { ProjectArtwork } from './components/ProjectArtwork';
import { ProjectModal } from './components/ProjectModal';
import { ResumeEditorDrawer } from './components/ResumeEditorDrawer';
import { SafeImage } from './components/SafeImage';
import { RailSection, SectionRail } from './components/SectionRail';
import { WireframeOrbs } from './components/WireframeOrbs';
import { auth, googleProvider, OWNER_EMAIL } from './firebase';
import { ProjectCategory, ProjectItem, ResumeData } from './types/resume';
import {
  checkAdminDocument,
  fetchPublishedPortfolio,
  publishPortfolioToCloud,
} from './utils/portfolioCloud';
import { loadResumeData, resetResumeData, saveResumeData } from './utils/storage';

type FilterOption = 'All' | ProjectCategory;
type ThemeMode = 'dark' | 'light';

const FILTER_OPTIONS: FilterOption[] = ['All', 'Product', 'Engineering', 'Design'];
const THEME_STORAGE_KEY = 'portfolio_theme_v1';

const RAIL_SECTIONS: RailSection[] = [
  { id: 'home', index: '01', label: 'Home' },
  { id: 'about', index: '02', label: 'About' },
  { id: 'projects', index: '03', label: 'Projects' },
  { id: 'experience', index: '04', label: 'Experience' },
  { id: 'contact', index: '05', label: 'Contact' },
];

const SERVICES = [
  {
    index: '01.',
    title: 'Full-Stack Web Apps',
    detail: 'Responsive React and TypeScript interfaces backed by clean Node.js APIs and authentication.',
  },
  {
    index: '02.',
    title: 'Backend & API Systems',
    detail: 'Structured REST services, relational and NoSQL data modeling, and maintainable business logic.',
  },
  {
    index: '03.',
    title: 'UI & Design Systems',
    detail: 'Accessible component kits, dark and light theme tokens, and crisp responsive layouts.',
  },
  {
    index: '04.',
    title: 'Cloud & Performance',
    detail: 'Fast production deployments, Core Web Vitals optimization, and reliable hosting workflows.',
  },
];

function splitHeadlineForAccent(headline: string): { lead: string; accent: string } {
  const words = headline.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 2) {
    return { lead: headline, accent: '' };
  }
  const accentCount = words.length >= 5 ? 3 : 2;
  return {
    lead: words.slice(0, words.length - accentCount).join(' '),
    accent: words.slice(words.length - accentCount).join(' '),
  };
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access issues
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [resume, setResume] = useState<ResumeData>(() => loadResumeData());
  const [saveState, setSaveState] = useState<'saved' | 'error'>('saved');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [publishMessage, setPublishMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Keep page SEO metadata, canonical URL, and Schema.org Person JSON-LD in sync with live profile
  useEffect(() => {
    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    const pageTitle = `${resume.profile.name} — ${resume.profile.role}`;
    const descriptionSource = resume.profile.summaryForPrint || resume.profile.bio;
    const pageDescription =
      descriptionSource.length > 158
        ? `${descriptionSource.slice(0, 155).trim()}...`
        : descriptionSource;

    document.title = pageTitle;

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMeta('name', 'description', pageDescription);
    setMeta('name', 'author', resume.profile.name);
    setMeta('property', 'og:site_name', resume.profile.name);
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', pageDescription);
    setMeta('property', 'og:url', pageUrl);
    setMeta('name', 'twitter:title', pageTitle);
    setMeta('name', 'twitter:description', pageDescription);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', pageUrl);

    const schemaEl = document.getElementById('person-jsonld');
    if (schemaEl) {
      const schemaPayload = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: resume.profile.name,
        jobTitle: resume.profile.role,
        description: pageDescription,
        url: pageUrl,
        email: resume.profile.email ? `mailto:${resume.profile.email}` : undefined,
        address: resume.profile.location
          ? { '@type': 'PostalAddress', addressLocality: resume.profile.location }
          : undefined,
        knowsAbout: resume.skillGroups.flatMap((g) => g.items).slice(0, 16),
        sameAs: resume.socials.map((s) => s.url).filter((url) => /^https?:\/\//i.test(url)),
      };
      schemaEl.textContent = JSON.stringify(schemaPayload);
    }
  }, [resume.profile, resume.skillGroups, resume.socials]);

  // Shared active section tracker for Header nav links and right-side SectionRail
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    RAIL_SECTIONS.forEach((section) => {
      const el = document.getElementById(section.id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(section.id);
            }
          });
        },
        { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  // Load latest published portfolio from Firestore once on startup
  useEffect(() => {
    let active = true;
    fetchPublishedPortfolio()
      .then((cloudData) => {
        if (!active || !cloudData) return;
        setResume(cloudData);
        saveResumeData(cloudData);
        setHasUnpublishedChanges(false);
      })
      .catch((error) => {
        console.error('Could not load published portfolio, using local copy.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  // Track Firebase Google Auth state & verified owner status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setPublishMessage(null);
      if (!nextUser) {
        setIsOwner(false);
        return;
      }
      const matchesBootstrappedOwner =
        nextUser.emailVerified && nextUser.email === OWNER_EMAIL;
      if (matchesBootstrappedOwner) {
        setIsOwner(true);
        return;
      }
      const hasAdminRecord = await checkAdminDocument(nextUser.uid);
      setIsOwner(Boolean(nextUser.emailVerified && hasAdminRecord));
    });
    return unsubscribe;
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleResumeChange = (next: ResumeData) => {
    setResume(next);
    setHasUnpublishedChanges(true);
    setPublishMessage(null);
    setSaveState(saveResumeData(next) ? 'saved' : 'error');
  };

  const handleReset = () => {
    const defaults = resetResumeData();
    setResume(defaults);
    setHasUnpublishedChanges(true);
    setSaveState('saved');
    setPublishMessage(null);
  };

  const handleSignIn = async () => {
    setPublishMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') return;
      setPublishMessage({
        type: 'error',
        text: 'Google sign-in could not be completed. Allow popups and try again.',
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setPublishMessage(null);
    } catch {
      setPublishMessage({
        type: 'error',
        text: 'Could not sign out right now. Please try again.',
      });
    }
  };

  const handlePublish = async () => {
    if (!user || !isOwner) return;
    setIsPublishing(true);
    setPublishMessage(null);
    try {
      await publishPortfolioToCloud(resume, user.uid);
      setHasUnpublishedChanges(false);
      setPublishMessage({
        type: 'success',
        text: 'Published live! Everyone who opens your share link now sees these updates.',
      });
    } catch (error) {
      const raw = error instanceof Error ? error.message : 'Publishing failed.';
      const text = raw.includes('Quota exceeded')
        ? 'Daily database quota reached. Your changes are still saved locally; try publishing again tomorrow.'
        : raw.startsWith('{')
          ? 'Could not publish right now. Confirm you are signed in with your verified owner Google account.'
          : raw;
      setPublishMessage({ type: 'error', text });
    } finally {
      setIsPublishing(false);
    }
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return resume.projects;
    return resume.projects.filter((project) => project.category === activeFilter);
  }, [resume.projects, activeFilter]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(resume.profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const { profile, metrics, experience, skillGroups, education, certifications, socials } = resume;
  const headlineParts = splitHeadlineForAccent(profile.headline);
  const badgeMetric = metrics[0] ?? { value: '4+', label: 'Years of Experience', detail: '' };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header
        brandName={profile.name}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onDownloadPdf={() => setPrintOpen(true)}
      />

      <SectionRail
        sections={RAIL_SECTIONS}
        activeId={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="no-print">
        {/* Hero Section matching the obsidian-emerald reference */}
        <section
          id="home"
          className="hero-atmosphere relative scroll-mt-16 overflow-x-clip border-b border-line/70"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 sm:pt-14 md:grid-cols-12 md:gap-8 lg:min-h-[calc(100vh-4rem)] lg:gap-12 lg:px-10 lg:pr-20 lg:py-16">
            {/* Left Copy Column (same row left of portrait on tablet/desktop, below portrait on phones) */}
            <div className="relative z-10 order-2 md:order-1 md:col-span-7">
              <WireframeOrbs />

              <p className="text-xs font-medium text-accent">
                {profile.availability}
                <span aria-hidden="true" className="text-ink-muted"> · </span>
                <span className="text-ink-muted">{profile.location}</span>
              </p>

              <p className="mt-5 font-display text-xl font-semibold text-ink-secondary sm:text-2xl">
                Hi, I&apos;m <span className="text-accent">{profile.name}</span>
              </p>

              <h1 className="hero-headline mt-2.5 max-w-2xl font-display font-extrabold text-ink">
                <span className="block">{headlineParts.lead}</span>
                {headlineParts.accent ? (
                  <span className="headline-gradient mt-1 block">{headlineParts.accent}</span>
                ) : null}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-[17px]">
                {profile.bio}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setPrintOpen(true)}
                  className="bracket-btn inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-lg border border-line bg-surface/90 px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-ink backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
                >
                  Download Resume
                  <Download className="h-4 w-4 text-accent" aria-hidden="true" />
                </button>

                <a
                  href="#contact"
                  className="group inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg border border-accent/45 bg-accent/10 px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-white"
                >
                  <Phone className="h-4 w-4 text-accent transition-colors group-hover:text-white" aria-hidden="true" />
                  Book a Call
                </a>

                {isOwner ? (
                  <button
                    type="button"
                    onClick={() => setEditorOpen(true)}
                    className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap px-2 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    {hasUnpublishedChanges ? 'Edit & Publish' : 'Edit Resume'}
                  </button>
                ) : null}
              </div>

              {socials.length > 0 ? (
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted">
                  {socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-accent"
                    >
                      {social.label}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Right Layered Portrait Frame (same row right of intro on tablet/desktop, above text on phones) */}
            <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end">
              <div className="relative w-full max-w-[300px] sm:max-w-[330px] md:max-w-[310px] lg:max-w-[380px]">
                {/* Rotated emerald/teal backplate layers */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rotate-[5deg] rounded-[2.25rem] bg-emerald-500/20 dark:bg-emerald-500/18"
                />
                <div
                  aria-hidden="true"
                  className="absolute -inset-1 -rotate-[4deg] rounded-[2.25rem] bg-cyan-500/15 dark:bg-teal-500/20"
                />

                <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[2rem] border border-accent/25 bg-surface shadow-2xl">
                  <SafeImage
                    src={profile.heroImageUrl}
                    alt={profile.heroImageAlt}
                    className="h-full w-full object-cover"
                    fallbackTitle={profile.name}
                    fallbackSubtitle={profile.role}
                  />
                </div>

                {/* Floating Experience Stat Card */}
                <div className="absolute -bottom-4 -right-2 flex items-center gap-3 rounded-2xl border border-accent/25 bg-surface/95 px-4 py-3 shadow-xl backdrop-blur-md lg:-right-4">
                  <div className="portrait-badge-gradient flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2 font-mono text-sm font-semibold text-white tabular-nums">
                    {badgeMetric.value.replace(/\s*yrs?/i, '')}
                  </div>
                  <div className="pr-1">
                    <p className="font-mono text-[11px] font-medium text-accent">Experience</p>
                    <p className="text-xs font-semibold leading-tight text-ink">
                      {badgeMetric.label}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About, Highlights & Services (Section 02) */}
        <section id="about" className="scroll-mt-16 border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:pr-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs text-accent">02. About</p>
                <h2 className="section-headline mt-2 font-display font-bold text-ink">
                  {profile.role}
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-relaxed text-ink-secondary lg:col-span-7">
                {profile.summaryForPrint || profile.bio}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-2 divide-x divide-y divide-line overflow-hidden rounded-2xl border border-line bg-canvas sm:grid-cols-4 sm:divide-y-0">
              {metrics.map((metric) => (
                <div key={metric.id} className="px-5 py-6 sm:px-6">
                  <p className="font-mono text-2xl font-medium tracking-tight text-ink tabular-nums sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-ink">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{metric.detail}</p>
                </div>
              ))}
            </div>

            {/* Services / What I Build */}
            <div className="mt-14 border-t border-line pt-12">
              <p className="text-xs font-medium text-ink-muted">What I build</p>
              <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {SERVICES.map((service) => (
                  <div key={service.index} className="border-t border-line/80 pt-4">
                    <p className="font-mono text-xs text-accent tabular-nums">{service.index}</p>
                    <h3 className="mt-2 font-display text-base font-semibold text-ink">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {service.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Selected Projects Bento Grid (Section 03) */}
        <section
          id="projects"
          className="mx-auto max-w-6xl scroll-mt-16 px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:pr-20"
        >
          <div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs text-accent">03. Projects</p>
              <h2 className="section-headline mt-2 font-display font-bold text-ink">
                Selected case studies &amp; shipped builds
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="flex w-fit flex-wrap items-center gap-1 rounded-lg border border-line bg-surface p-1"
            >
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option}
                  role="tab"
                  type="button"
                  aria-selected={activeFilter === option}
                  onClick={() => setActiveFilter(option)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeFilter === option
                      ? 'bg-accent text-white'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-ink-secondary">No projects in this category yet.</p>
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className="mt-3 text-sm font-medium text-accent hover:underline"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {filteredProjects.map((project) => {
                const isWide = project.featured && activeFilter === 'All';
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface text-left transition-all duration-200 hover:border-accent/60 ${
                      isWide ? 'md:col-span-2' : 'md:col-span-1'
                    }`}
                  >
                    <div
                      className={`w-full overflow-hidden bg-surface-subtle ${
                        isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <ProjectArtwork
                        project={project}
                        className="transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                          <span>
                            {project.category}
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums text-accent">
                              {project.year}
                            </span>
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                            aria-hidden="true"
                          />
                        </div>

                        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink">
                          {project.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                          {project.summary}
                        </p>
                      </div>

                      <p className="mt-5 truncate text-xs text-ink-muted">
                        {project.deliverables.length > 0
                          ? project.deliverables.slice(0, 3).join(' · ')
                          : project.role}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Experience Timeline & Capabilities (Section 04) */}
        <section
          id="experience"
          className="scroll-mt-16 border-t border-line bg-surface py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 lg:pr-20">
            <div className="flex flex-col gap-3 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-xs text-accent">04. Experience</p>
                <h2 className="section-headline mt-2 font-display font-bold text-ink">
                  Career timeline
                </h2>
              </div>
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="w-fit whitespace-nowrap text-sm font-medium text-accent underline-offset-4 transition-colors hover:underline"
                >
                  Update roles
                </button>
              ) : null}
            </div>

            <div className="divide-y divide-line">
              {experience.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-4 py-10 md:grid-cols-12 md:gap-10"
                >
                  <div className="md:col-span-4">
                    <p className="font-mono text-sm font-medium text-accent tabular-nums">
                      {item.period}
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{item.location}</p>
                  </div>

                  <div className="md:col-span-8">
                    <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                      {item.role}
                    </h3>
                    <p className="mt-1 font-serif text-base text-ink-secondary">{item.company}</p>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                      {item.summary}
                    </p>
                    {item.highlights.length > 0 ? (
                      <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                        {item.highlights.map((bullet, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span aria-hidden="true" className="text-accent">–</span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

            {/* Skills & Education Split */}
            <div className="mt-16 grid gap-12 border-t border-line pt-16 lg:grid-cols-12 lg:gap-16">
              <div id="skills" className="scroll-mt-20 lg:col-span-6">
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                  Technical stack &amp; skills
                </h2>
                <div className="mt-6 divide-y divide-line">
                  {skillGroups.map((group, idx) => (
                    <div key={group.id} className="py-5">
                      <h3 className="font-display text-base font-semibold text-ink">
                        <span className="font-mono text-xs text-accent tabular-nums">
                          {`0${idx + 1}. `}
                        </span>
                        {group.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div id="education" className="scroll-mt-20 lg:col-span-6">
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                  Education &amp; credentials
                </h2>
                <div className="mt-6 divide-y divide-line">
                  {education.map((edu) => (
                    <div key={edu.id} className="py-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-ink">
                          {edu.degree}
                        </h3>
                        <span className="font-mono text-xs text-accent tabular-nums">
                          {edu.year}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {edu.institution}
                        <span aria-hidden="true"> · </span>
                        {edu.location}
                      </p>
                      {edu.detail ? (
                        <p className="mt-2 text-xs leading-relaxed text-ink-muted">{edu.detail}</p>
                      ) : null}
                    </div>
                  ))}

                  {certifications.length > 0 ? (
                    <div className="py-5">
                      <h3 className="font-display text-base font-semibold text-ink">
                        Certifications
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                        {certifications.map((cert) => (
                          <li
                            key={cert.id}
                            className="flex flex-wrap items-baseline justify-between gap-2"
                          >
                            <span>
                              {cert.name}
                              <span aria-hidden="true"> · </span>
                              <span className="text-ink-muted">{cert.issuer}</span>
                            </span>
                            <span className="font-mono text-xs text-accent tabular-nums">
                              {cert.year}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section (Section 05) */}
        <ContactSection
          email={profile.email}
          phone={profile.phone}
          location={profile.location}
          availability={profile.availability}
          socials={socials}
          copiedEmail={copiedEmail}
          onCopyEmail={handleCopyEmail}
        />
      </main>

      <footer className="no-print border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="transition-colors hover:text-accent"
            >
              {isOwner ? 'Edit Resume' : 'Owner Edit'}
            </button>
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="transition-colors hover:text-accent"
            >
              Print / Save PDF
            </button>
            <a href="#home" className="transition-colors hover:text-accent">
              Back to top
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        projects={filteredProjects.length > 0 ? filteredProjects : resume.projects}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />

      <ResumeEditorDrawer
        open={editorOpen}
        data={resume}
        saveState={saveState}
        user={user}
        isOwner={isOwner}
        isPublishing={isPublishing}
        hasUnpublishedChanges={hasUnpublishedChanges}
        publishMessage={publishMessage}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onPublish={handlePublish}
        onChange={handleResumeChange}
        onReset={handleReset}
        onClose={() => setEditorOpen(false)}
      />

      <PrintResumeModal
        open={printOpen}
        data={resume}
        onClose={() => setPrintOpen(false)}
      />
    </div>
  );
}
