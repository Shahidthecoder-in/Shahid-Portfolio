import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, PORTFOLIO_DOC_ID } from '../firebase';
import { ProjectItem, ResumeData } from '../types/resume';

const COLLECTION = 'portfolios';
const DOC_PATH = `${COLLECTION}/${PORTFOLIO_DOC_ID}`;

function clip(value: string | undefined, maxLen: number): string {
  return String(value ?? '').slice(0, maxLen);
}

/**
 * Strips undefined values and enforces exact schema keys & blueprint length/array limits
 * so outgoing Firestore mutations always satisfy firestore.rules.
 */
export function sanitizePortfolioForCloud(data: ResumeData) {
  const profile = {
    name: clip(data.profile.name.trim() || 'Your Name', 120),
    role: clip(data.profile.role, 160),
    location: clip(data.profile.location, 120),
    availability: clip(data.profile.availability, 120),
    headline: clip(data.profile.headline, 240),
    bio: clip(data.profile.bio, 1000),
    email: clip(data.profile.email, 254),
    phone: clip(data.profile.phone, 60),
    website: clip(data.profile.website, 200),
    heroImageUrl: clip(data.profile.heroImageUrl, 220000),
    heroImageAlt: clip(data.profile.heroImageAlt, 240),
    heroImageCaption: clip(data.profile.heroImageCaption, 240),
    summaryForPrint: clip(data.profile.summaryForPrint, 1500),
  };

  const socials = data.socials.slice(0, 10).map((s) => ({
    id: clip(s.id, 64),
    label: clip(s.label, 60),
    url: clip(s.url, 300),
  }));

  const metrics = data.metrics.slice(0, 8).map((m) => ({
    id: clip(m.id, 64),
    value: clip(m.value, 40),
    label: clip(m.label, 80),
    detail: clip(m.detail, 120),
  }));

  const projects = data.projects.slice(0, 20).map((p: ProjectItem) => {
    const clean: Record<string, unknown> = {
      id: clip(p.id, 64),
      title: clip(p.title, 160),
      category: p.category,
      year: clip(p.year, 20),
      role: clip(p.role, 120),
      client: clip(p.client, 160),
      summary: clip(p.summary, 1000),
      challenge: clip(p.challenge, 1000),
      outcome: clip(p.outcome, 1000),
      deliverables: p.deliverables.slice(0, 12).map((d) => clip(d, 80)),
      featured: Boolean(p.featured),
    };
    if (p.imageUrl) clean.imageUrl = clip(p.imageUrl, 220000);
    if (p.artworkVariant) clean.artworkVariant = p.artworkVariant;
    if (p.liveUrl) clean.liveUrl = clip(p.liveUrl, 300);
    if (p.repoUrl) clean.repoUrl = clip(p.repoUrl, 300);
    return clean;
  });

  const experience = data.experience.slice(0, 20).map((e) => ({
    id: clip(e.id, 64),
    role: clip(e.role, 160),
    company: clip(e.company, 160),
    location: clip(e.location, 120),
    period: clip(e.period, 80),
    summary: clip(e.summary, 1000),
    highlights: e.highlights.slice(0, 12).map((h) => clip(h, 400)),
  }));

  const skillGroups = data.skillGroups.slice(0, 12).map((g) => ({
    id: clip(g.id, 64),
    title: clip(g.title, 100),
    items: g.items.slice(0, 24).map((item) => clip(item, 60)),
  }));

  const education = data.education.slice(0, 10).map((edu) => ({
    id: clip(edu.id, 64),
    degree: clip(edu.degree, 160),
    institution: clip(edu.institution, 160),
    year: clip(edu.year, 40),
    location: clip(edu.location, 120),
    detail: clip(edu.detail, 500),
  }));

  const certifications = data.certifications.slice(0, 15).map((cert) => ({
    id: clip(cert.id, 64),
    name: clip(cert.name, 160),
    issuer: clip(cert.issuer, 160),
    year: clip(cert.year, 40),
  }));

  return {
    profile,
    socials,
    metrics,
    projects,
    experience,
    skillGroups,
    education,
    certifications,
  };
}

function isOfflineError(error: unknown): boolean {
  const err = error as { code?: string; message?: string };
  const msg = String(err?.message ?? '');
  return (
    err?.code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('Could not reach Cloud Firestore backend')
  );
}

export async function fetchPublishedPortfolio(): Promise<ResumeData | null> {
  try {
    const snap = await getDoc(doc(db, COLLECTION, PORTFOLIO_DOC_ID));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<ResumeData>;
    if (!raw?.profile?.name) return null;
    return {
      profile: raw.profile,
      socials: Array.isArray(raw.socials) ? raw.socials : [],
      metrics: Array.isArray(raw.metrics) ? raw.metrics : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      experience: Array.isArray(raw.experience) ? raw.experience : [],
      skillGroups: Array.isArray(raw.skillGroups) ? raw.skillGroups : [],
      education: Array.isArray(raw.education) ? raw.education : [],
      certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    };
  } catch (error) {
    if (isOfflineError(error)) {
      console.warn('Firestore backend temporarily unreachable; displaying local copy.');
      return null;
    }
    handleFirestoreError(error, OperationType.GET, DOC_PATH);
  }
}

export async function publishPortfolioToCloud(data: ResumeData, uid: string): Promise<void> {
  const payload = sanitizePortfolioForCloud(data);
  const approxBytes = JSON.stringify(payload).length;
  if (approxBytes > 880000) {
    throw new Error(
      'Your portfolio data and uploaded images exceed the cloud save size limit. Use smaller photos or image links.'
    );
  }

  const ref = doc(db, COLLECTION, PORTFOLIO_DOC_ID);
  let exists = false;
  try {
    const current = await getDoc(ref);
    exists = current.exists();
  } catch (error) {
    if (isOfflineError(error)) {
      throw new Error(
        'Could not reach the cloud database right now. Your draft is saved locally — please try publishing again in a moment.'
      );
    }
    handleFirestoreError(error, OperationType.GET, DOC_PATH);
  }

  try {
    if (exists) {
      await updateDoc(ref, {
        ...payload,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (isOfflineError(error)) {
      throw new Error(
        'Could not reach the cloud database right now. Your draft is saved locally — please try publishing again in a moment.'
      );
    }
    handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, DOC_PATH);
  }
}

export async function checkAdminDocument(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}
