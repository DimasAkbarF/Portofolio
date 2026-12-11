import { certificates as fallbackCerts } from '@/data/certificates';
import { timelineItems as fallbackTimeline } from '@/data/experience';
import { projects as fallbackProjects } from '@/data/projects';

const DEFAULT_SKILL_NAMES: Array<{ name: string; tier: 'core' | 'working' }> = [
  { name: 'JavaScript', tier: 'core' },
  { name: 'TypeScript', tier: 'core' },
  { name: 'ReactJS', tier: 'core' },
  { name: 'Next.js', tier: 'core' },
  { name: 'PostgreSQL', tier: 'core' },
  { name: 'Tailwind CSS', tier: 'core' },
  { name: 'Git', tier: 'working' },
  { name: 'MySQL', tier: 'working' },
  { name: 'Node.js', tier: 'working' },
  { name: 'MongoDB', tier: 'working' },
  { name: 'GitHub', tier: 'working' },
  { name: 'Vite', tier: 'working' },
  { name: 'WordPress', tier: 'working' },
  { name: 'Supabase', tier: 'working' },
  { name: 'Vercel', tier: 'working' },
  { name: 'Figma', tier: 'working' },
  { name: 'FigCraft', tier: 'working' },
  { name: 'Antigravity', tier: 'working' },
  { name: 'Fedora', tier: 'working' },
  { name: 'Bash', tier: 'working' },
];

export type SiteSettings = {
  id: number;
  hero_badge: string;
  hero_statement: string;
  role_line_1: string;
  role_line_2: string;
  location_text: string;
  about_lead: string;
  about_bio: string;
  email: string;
  github_url: string;
  instagram_url: string;
  website_url: string;
  footer_avatar_url: string | null;
};

export type DbProject = {
  id: string;
  slug: string;
  title: string;
  discipline: string;
  description: string;
  tags: string[];
  image_url: string;
  src_set?: string;
  frame_bg: string;
  live_url: string | null;
  source_url: string | null;
  sort_order: number;
};

export type DbCertificate = {
  id: string;
  title: string;
  issuer: string;
  image_url: string;
  sort_order: number;
};

export type DbTimelineItem = {
  id: string;
  category: string;
  title: string;
  role: string;
  period: string;
  description: string;
  sort_order: number;
};

export type DbSkill = {
  id: string;
  name: string;
  tier: 'core' | 'working';
  sort_order: number;
};

export type DbMediaFile = {
  id: string;
  slug: string | null;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type PortfolioPayload = {
  settings: SiteSettings;
  projects: DbProject[];
  certificates: DbCertificate[];
  timeline: DbTimelineItem[];
  skills: DbSkill[];
};

export type AuthStatus = {
  hasAdmin: boolean;
  authenticated: boolean;
  email: string | null;
};

const DISCIPLINE_MAP: Record<string, string> = {
  KlinikMedika: 'Clinic Booking, Live Queue & Portals',
  MyCash: 'Fullstack Billing & Supabase RLS',
  TechFix: 'Web Platform, Next.js & SEO',
  Tirtax: 'Web Application & UI Design',
  Kernel: 'Android Kernel & KernelSU',
  Magisk: 'Magisk Module & Shell Tuning',
};

const FRAME_BG_MAP: Record<string, string> = {
  KlinikMedika: '#DCE8E6',
  MyCash: '#D8DDE4',
  TechFix: '#D6D3CE',
  Tirtax: '#DCE1DF',
  Kernel: '#26282C',
  Magisk: '#2B2D31',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  hero_badge: 'Informatics Engineering · Universitas Pamulang',
  hero_statement: 'Web Developer',
  role_line_1: '',
  role_line_2: '',
  location_text: 'Located in Indonesia',
  about_lead:
    'I am an Informatics Engineering student who ships interfaces for the web. I care about the part that usually gets skipped: what happens to the layout on a slow connection, a small phone and a thumb that does not aim well.',
  about_bio:
    'Dimas Akbar Faturohman is a Web developer and Informatics Engineering student at Universitas Pamulang, Indonesia. I work in React, TypeScript and Tailwind, and outside the browser I work on Android shell modules and a custom kernel for a device I happen to own.',
  email: 'dimasakbr299@gmail.com',
  github_url: 'https://github.com/DimasAkbarF',
  instagram_url: 'https://www.instagram.com/dimasakbr29',
  website_url: 'https://dimasakbar.xyz/',
  footer_avatar_url: '/assets/About-studio.webp',
};

export const DEFAULT_PORTFOLIO_DATA: PortfolioPayload = {
  settings: DEFAULT_SETTINGS,
  projects: fallbackProjects.map((p, idx) => ({
    id: `local-${p.id}`,
    slug: p.id.toLowerCase(),
    title: p.title,
    discipline: DISCIPLINE_MAP[p.id] ?? p.tags.join(' · '),
    description: p.description,
    tags: p.tags,
    image_url: p.image,
    src_set: p.srcSet,
    frame_bg: FRAME_BG_MAP[p.id] ?? '#D8DDE4',
    live_url: p.links?.live ?? null,
    source_url: p.links?.source ?? null,
    sort_order: idx + 1,
  })),
  certificates: fallbackCerts.map((c, idx) => ({
    id: `local-cert-${idx}`,
    title: c.title,
    issuer: c.issuer,
    image_url: c.image,
    sort_order: idx + 1,
  })),
  timeline: fallbackTimeline.map((t, idx) => ({
    id: `local-tl-${idx}`,
    category: t.category,
    title: t.title,
    role: t.role,
    period: t.period,
    description: t.description,
    sort_order: idx + 1,
  })),
  skills: DEFAULT_SKILL_NAMES.map((s, idx) => ({
    id: `local-skill-${idx}`,
    name: s.name,
    tier: s.tier,
    sort_order: idx + 1,
  })),
};

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `Request gagal (${res.status})`);
  }
  return payload;
}

/**
 * Fetches live portfolio content from `/api/portfolio` (Neon Postgres).
 * Falls back cleanly to static defaults during SSR or offline preview.
 */
export async function fetchPortfolioData(): Promise<{
  data: PortfolioPayload;
  fromDatabase: boolean;
}> {
  if (typeof window === 'undefined') {
    return { data: DEFAULT_PORTFOLIO_DATA, fromDatabase: false };
  }

  try {
    const res = await fetch('/api/portfolio', { credentials: 'same-origin' });
    if (!res.ok) {
      return { data: DEFAULT_PORTFOLIO_DATA, fromDatabase: false };
    }
    const json = (await res.json()) as {
      settings: SiteSettings | null;
      projects: DbProject[];
      certificates: DbCertificate[];
      timeline: DbTimelineItem[];
      skills: DbSkill[];
    };

    return {
      fromDatabase: true,
      data: {
        settings: json.settings ? { ...DEFAULT_SETTINGS, ...json.settings } : DEFAULT_SETTINGS,
        projects: json.projects?.length ? json.projects : DEFAULT_PORTFOLIO_DATA.projects,
        certificates: json.certificates?.length
          ? json.certificates
          : DEFAULT_PORTFOLIO_DATA.certificates,
        timeline: json.timeline?.length ? json.timeline : DEFAULT_PORTFOLIO_DATA.timeline,
        skills: json.skills?.length ? json.skills : DEFAULT_PORTFOLIO_DATA.skills,
      },
    };
  } catch {
    return { data: DEFAULT_PORTFOLIO_DATA, fromDatabase: false };
  }
}

/* ============================================================================
   Auth API (/api/auth)
   ========================================================================== */
export function fetchAuthStatus(): Promise<AuthStatus> {
  return apiJson<AuthStatus>('/api/auth', { method: 'GET' });
}

export function setupAdminAccount(email: string, password: string) {
  return apiJson<{ ok: boolean; email: string }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'setup', email, password }),
  });
}

export function loginAdmin(email: string, password: string) {
  return apiJson<{ ok: boolean; email: string }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'login', email, password }),
  });
}

export function changeAdminPassword(newPassword: string) {
  return apiJson<{ ok: boolean }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'change-password', newPassword }),
  });
}

export function logoutAdmin() {
  return apiJson<{ ok: boolean }>('/api/auth', { method: 'DELETE' });
}

/* ============================================================================
   Media Upload & Library API (/api/media — Stored Directly in Neon DB)
   ========================================================================== */
async function compressImageToBase64(
  file: File,
  maxWidth = 1400,
  quality = 0.84
): Promise<{ base64: string; mime: string }> {
  const blobToDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.readAsDataURL(blob);
    });

  if (file.type === 'image/svg+xml') {
    const dataUrl = await blobToDataUrl(file);
    return { base64: dataUrl.split(',')[1] || '', mime: 'image/svg+xml' };
  }

  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    const raw = await blobToDataUrl(file);
    return { base64: raw.split(',')[1] || '', mime: file.type || 'image/jpeg' };
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webpBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', quality)
  );
  const finalBlob = webpBlob ?? file;
  const dataUrl = await blobToDataUrl(finalBlob);
  return {
    base64: dataUrl.split(',')[1] || '',
    mime: finalBlob.type || 'image/webp',
  };
}

export async function uploadPortfolioImage(
  file: File,
  kind: 'projects' | 'certificates' | 'avatar'
): Promise<string> {
  const maxWidth = kind === 'avatar' ? 512 : 1400;
  const { base64, mime } = await compressImageToBase64(file, maxWidth, 0.84);
  const baseName = file.name.replace(/\.[^.]+$/, '');
  const filename = `${kind}-${baseName}.webp`;

  const res = await apiJson<{ id: string; url: string }>('/api/media', {
    method: 'POST',
    body: JSON.stringify({
      filename,
      mime_type: mime,
      data_base64: base64,
    }),
  });
  return res.url;
}

export async function fetchMediaLibrary(): Promise<DbMediaFile[]> {
  const res = await apiJson<{ files: DbMediaFile[] }>('/api/media?list=1', {
    method: 'GET',
  });
  return res.files ?? [];
}

export async function deleteMediaFile(id: string) {
  await apiJson<{ ok: boolean }>(`/api/media?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/* ============================================================================
   Admin CRUD Operations (/api/admin)
   ========================================================================== */
export async function updateSiteSettings(payload: Partial<SiteSettings>) {
  await apiJson('/api/admin', {
    method: 'POST',
    body: JSON.stringify({ entity: 'settings', data: payload }),
  });
}

export async function upsertProject(
  project: Omit<DbProject, 'id' | 'src_set'> & { id?: string }
) {
  await apiJson('/api/admin', {
    method: 'POST',
    body: JSON.stringify({ entity: 'project', data: project }),
  });
}

export async function deleteProject(id: string) {
  await apiJson(`/api/admin?entity=project&id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function upsertCertificate(
  cert: Omit<DbCertificate, 'id'> & { id?: string }
) {
  await apiJson('/api/admin', {
    method: 'POST',
    body: JSON.stringify({ entity: 'certificate', data: cert }),
  });
}

export async function deleteCertificate(id: string) {
  await apiJson(`/api/admin?entity=certificate&id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function upsertTimelineItem(
  item: Omit<DbTimelineItem, 'id'> & { id?: string }
) {
  await apiJson('/api/admin', {
    method: 'POST',
    body: JSON.stringify({ entity: 'timeline', data: item }),
  });
}

export async function deleteTimelineItem(id: string) {
  await apiJson(`/api/admin?entity=timeline&id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function upsertSkill(skill: Omit<DbSkill, 'id'> & { id?: string }) {
  await apiJson('/api/admin', {
    method: 'POST',
    body: JSON.stringify({ entity: 'skill', data: skill }),
  });
}

export async function deleteSkill(id: string) {
  await apiJson(`/api/admin?entity=skill&id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
