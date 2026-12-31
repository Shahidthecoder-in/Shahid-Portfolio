export type ProjectCategory = 'Product' | 'Engineering' | 'Design';

export type ProjectArtworkVariant = 'grid-architecture' | 'token-system' | 'minimal-monograph';

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface MetricItem {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
  role: string;
  client: string;
  summary: string;
  challenge: string;
  outcome: string;
  deliverables: string[];
  imageUrl?: string;
  artworkVariant?: ProjectArtworkVariant;
  featured: boolean;
  liveUrl?: string;
  repoUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  location: string;
  detail: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeData {
  profile: {
    name: string;
    role: string;
    location: string;
    availability: string;
    headline: string;
    bio: string;
    email: string;
    phone: string;
    website: string;
    heroImageUrl: string;
    heroImageAlt: string;
    heroImageCaption: string;
    summaryForPrint: string;
  };
  socials: SocialLink[];
  metrics: MetricItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  skillGroups: SkillGroup[];
  education: EducationItem[];
  certifications: CertificationItem[];
}
