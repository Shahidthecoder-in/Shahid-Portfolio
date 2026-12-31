import { DEFAULT_RESUME } from '../data/defaultResume';
import { ResumeData } from '../types/resume';

const STORAGE_KEY = 'portfolio_resume_data_v1';

export function loadResumeData(): ResumeData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RESUME;
    const parsed = JSON.parse(raw) as Partial<ResumeData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile?.name) {
      return DEFAULT_RESUME;
    }
    return {
      profile: { ...DEFAULT_RESUME.profile, ...parsed.profile },
      socials: Array.isArray(parsed.socials) ? parsed.socials : DEFAULT_RESUME.socials,
      metrics: Array.isArray(parsed.metrics) ? parsed.metrics : DEFAULT_RESUME.metrics,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_RESUME.projects,
      experience: Array.isArray(parsed.experience) ? parsed.experience : DEFAULT_RESUME.experience,
      skillGroups: Array.isArray(parsed.skillGroups) ? parsed.skillGroups : DEFAULT_RESUME.skillGroups,
      education: Array.isArray(parsed.education) ? parsed.education : DEFAULT_RESUME.education,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : DEFAULT_RESUME.certifications,
    };
  } catch {
    return DEFAULT_RESUME;
  }
}

export function saveResumeData(data: ResumeData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetResumeData(): ResumeData {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access failures in restricted browsing modes
  }
  return DEFAULT_RESUME;
}
