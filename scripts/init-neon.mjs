import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvLocal() {
  const envFile = path.join(root, '.env.local');
  if (!fs.existsSync(envFile)) return;
  const lines = fs.readFileSync(envFile, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

loadEnvLocal();

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL is missing in environment / .env.local');
  process.exit(1);
}

const sql = neon(dbUrl);

async function seedMedia(relPath, slugKey, updateExisting = false) {
  const abs = path.join(root, relPath);
  const existing = await sql`SELECT id FROM media_files WHERE slug = ${slugKey} LIMIT 1`;
  if (existing.length > 0 && !updateExisting) {
    return `/api/media?id=${existing[0].id}`;
  }
  const buf = fs.readFileSync(abs);
  const b64 = buf.toString('base64');
  const filename = path.basename(abs);
  if (existing.length > 0) {
    await sql`
      UPDATE media_files
      SET filename = ${filename}, mime_type = 'image/webp', data_base64 = ${b64}, size_bytes = ${buf.length}
      WHERE id = ${existing[0].id}
    `;
    return `/api/media?id=${existing[0].id}`;
  }
  const inserted = await sql`
    INSERT INTO media_files (slug, filename, mime_type, data_base64, size_bytes)
    VALUES (${slugKey}, ${filename}, 'image/webp', ${b64}, ${buf.length})
    RETURNING id
  `;
  return `/api/media?id=${inserted[0].id}`;
}

async function main() {
  console.log('Creating Neon Postgres tables...');

  await sql`
    CREATE TABLE IF NOT EXISTS media_files (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text UNIQUE,
      filename text NOT NULL,
      mime_type text NOT NULL DEFAULT 'image/webp',
      data_base64 text NOT NULL,
      size_bytes int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text UNIQUE NOT NULL,
      password_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      hero_badge text NOT NULL DEFAULT 'Informatics Engineering · Universitas Pamulang',
      hero_statement text NOT NULL DEFAULT 'Web Developer',
      role_line_1 text NOT NULL DEFAULT '',
      role_line_2 text NOT NULL DEFAULT '',
      location_text text NOT NULL DEFAULT 'Located in Indonesia',
      about_lead text NOT NULL DEFAULT 'I am an Informatics Engineering student who ships interfaces for the web. I care about the part that usually gets skipped: what happens to the layout on a slow connection, a small phone and a thumb that does not aim well.',
      about_bio text NOT NULL DEFAULT 'Dimas Akbar Faturohman is a Web developer and Informatics Engineering student at Universitas Pamulang, Indonesia. I work in React, TypeScript and Tailwind, and outside the browser I work on Android shell modules and a custom kernel for a device I happen to own.',
      email text NOT NULL DEFAULT 'dimasakbr299@gmail.com',
      github_url text NOT NULL DEFAULT 'https://github.com/DimasAkbarF',
      instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/dimasakbr29',
      website_url text NOT NULL DEFAULT 'https://dimasakbar.xyz/',
      footer_avatar_url text,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text UNIQUE NOT NULL,
      title text NOT NULL,
      discipline text NOT NULL,
      description text NOT NULL,
      tags text[] NOT NULL DEFAULT '{}',
      image_url text NOT NULL,
      frame_bg text NOT NULL DEFAULT '#D8DDE4',
      live_url text,
      source_url text,
      sort_order int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS certificates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text UNIQUE,
      title text NOT NULL,
      issuer text NOT NULL,
      image_url text NOT NULL,
      sort_order int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS timeline_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      category text NOT NULL,
      title text NOT NULL,
      role text NOT NULL,
      period text NOT NULL,
      description text NOT NULL,
      sort_order int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS skills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text UNIQUE NOT NULL,
      tier text NOT NULL DEFAULT 'core' CHECK (tier IN ('core', 'working')),
      sort_order int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  console.log('Seeding site settings...');
  await sql`INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`;

  console.log('Uploading existing project & certificate photos into Neon media_files...');
  const imgKlinikMedika = await seedMedia('public/assets/KlinikMedika-800.webp', 'project-klinikmedika', true);
  const imgMyCash = await seedMedia('public/assets/MyCash-800.webp', 'project-mycash');
  const imgTechFix = await seedMedia('public/assets/Tech-800.webp', 'project-techfix', true);
  const imgTirtax = await seedMedia('public/assets/pajakweb-800.webp', 'project-tirtax');
  const imgKernel = await seedMedia('public/assets/Kernel-800.webp', 'project-kernel');
  const imgMagisk = await seedMedia('public/assets/module-800.webp', 'project-magisk');

  const certDicoding = await seedMedia('src/assets/certificates/dasarai-gallery.webp', 'cert-dicoding-ai');
  const certUnpamAi = await seedMedia('src/assets/certificates/ai-gallery.webp', 'cert-unpam-ai');
  const certUnpamWs = await seedMedia('src/assets/certificates/ai1-gallery.webp', 'cert-unpam-workshop');
  const certGdg = await seedMedia('src/assets/certificates/gdg-gallery.webp', 'cert-gdg');
  const certPython = await seedMedia('src/assets/certificates/python-gallery.webp', 'cert-python');

  console.log('Seeding projects...');
  const projectSeeds = [
    {
      slug: 'klinik-medika',
      title: 'Klinik Medika',
      discipline: 'Clinic Booking, Live Queue & Portals',
      description:
        'A modern multi-branch clinic platform featuring online doctor consultation booking, real-time queue tracking across polyclinics, medical record summaries, automated WhatsApp reminders, and dedicated Patient, Doctor, and Admin portals.',
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Healthcare'],
      image_url: imgKlinikMedika,
      frame_bg: '#DCE8E6',
      live_url: 'https://klinik-medika.vercel.app/',
      source_url: null,
      sort_order: 0,
    },
    {
      slug: 'mycash',
      title: 'MyCash',
      discipline: 'Fullstack Billing & Supabase RLS',
      description:
        'A web billing and payment portal with two separate product areas, Admin and User. Admins manage accounts and invoices; users view their bills, pay by QRIS (including partial installments), upload proof of payment, and track verification status. Built with Next.js 16 App Router, Supabase (Auth, Postgres, Storage, Row Level Security), TypeScript and Tailwind CSS v4, with role-based access control, server actions and Zod validation.',
      tags: ['Next.js', 'Supabase', 'TypeScript', 'Tailwind CSS'],
      image_url: imgMyCash,
      frame_bg: '#D8DDE4',
      live_url: 'https://mycash-delta.vercel.app',
      source_url: 'https://github.com/DimasAkbarF/MyC4sh',
      sort_order: 1,
    },
    {
      slug: 'techfix',
      title: 'TechFix Software',
      discipline: 'Web Platform, Next.js & SEO',
      description:
        'A professional Android technical-service platform with a human consultation layer, built with Next.js 15 App Router, TypeScript and Tailwind CSS v4: nine service guides, real-time search, an accessible FAQ, JSON-LD and a PWA manifest on its own domain.',
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'SEO'],
      image_url: imgTechFix,
      frame_bg: '#D6D3CE',
      live_url: 'https://techfixsoftware.my.id/',
      source_url: 'https://github.com/DimasAkbarF/techfixsoftware',
      sort_order: 2,
    },
    {
      slug: 'tirtax',
      title: 'Kalkulator Pajak UMKM',
      discipline: 'Web Application & UI Design',
      description:
        'A clean and responsive web application for estimating UMKM final income tax at 0.5%. Built with React, Vite, and Tailwind CSS, featuring automatic calculation, Rupiah formatting, and smooth light/dark mode support.',
      tags: ['Vite', 'Tailwind CSS', 'React', 'LocalStorage'],
      image_url: imgTirtax,
      frame_bg: '#DCE1DF',
      live_url: 'https://kalkulator-pajak-umkm.vercel.app/',
      source_url: 'https://github.com/DimasAkbarF/KalkulatorPajak',
      sort_order: 3,
    },
    {
      slug: 'kernel',
      title: 'Phoenix-Next',
      discipline: 'Android Kernel & KernelSU',
      description:
        'Developed and optimized a custom Android kernel for Redmi Note 9 (Merlinx), improving performance, power efficiency, and system stability while maintaining KernelSU support for AOSP Android 13–15.',
      tags: ['Android Kernel', 'KernelSU', 'AOSP', 'Linux', 'C'],
      image_url: imgKernel,
      frame_bg: '#26282C',
      live_url: null,
      source_url: 'https://github.com/DimasAkbarF',
      sort_order: 4,
    },
    {
      slug: 'magisk',
      title: 'Gabut Remake',
      discipline: 'Magisk Module & Shell Tuning',
      description:
        'Developed a shell-based Magisk module for MediaTek devices, focused on improving system responsiveness, runtime efficiency, and daily Android performance through lightweight system-level optimization.',
      tags: ['Shell', 'Magisk', 'MediaTek'],
      image_url: imgMagisk,
      frame_bg: '#2B2D31',
      live_url: null,
      source_url: 'https://github.com/DimasAkbarF',
      sort_order: 5,
    },
  ];

  for (const p of projectSeeds) {
    await sql`
      INSERT INTO projects (slug, title, discipline, description, tags, image_url, frame_bg, live_url, source_url, sort_order)
      VALUES (${p.slug}, ${p.title}, ${p.discipline}, ${p.description}, ${p.tags}, ${p.image_url}, ${p.frame_bg}, ${p.live_url}, ${p.source_url}, ${p.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  console.log('Seeding certificates...');
  const certSeeds = [
    { slug: 'dicoding-ai', title: 'Belajar Dasar AI', issuer: 'Dicoding Indonesia', image_url: certDicoding, sort_order: 1 },
    { slug: 'unpam-ai', title: 'Belajar Dasar AI', issuer: 'Universitas Pamulang', image_url: certUnpamAi, sort_order: 2 },
    { slug: 'unpam-workshop', title: 'Workshop', issuer: 'Universitas Pamulang', image_url: certUnpamWs, sort_order: 3 },
    { slug: 'gdg-indonesia', title: 'Google Developer Groups Event', issuer: 'GDG Indonesia', image_url: certGdg, sort_order: 4 },
    { slug: 'python-academy', title: 'Python Development', issuer: 'Python Academy', image_url: certPython, sort_order: 5 },
  ];

  for (const c of certSeeds) {
    await sql`
      INSERT INTO certificates (slug, title, issuer, image_url, sort_order)
      VALUES (${c.slug}, ${c.title}, ${c.issuer}, ${c.image_url}, ${c.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  console.log('Seeding timeline...');
  const existingTimeline = await sql`SELECT count(*)::int AS c FROM timeline_items`;
  if (existingTimeline[0].c === 0) {
    const timelineSeeds = [
      ['Education', 'Universitas Pamulang', 'Informatics Engineering Student', '2024 — Present',
        'I am currently studying Informatics Engineering while continuously developing my skills in programming, databases, software development, and web technologies. I also build small personal projects to practice problem solving and improve my practical understanding of web development.', 1],
      ['Learning', 'Web Development Learning', 'Frontend Development', '2024 — Present',
        'I am learning how to build responsive websites using HTML, CSS, JavaScript, React, and Tailwind CSS, with a focus on clean layouts, UI structure, responsive design, and better user experience.', 2],
      ['Practice', 'Personal Projects', 'Practice & Exploration', '2025 — Present',
        'I build small personal projects to apply what I learn, improve my problem-solving skills, and understand the real process of creating modern web interfaces from layout to implementation.', 3],
      ['Current Focus', 'Frontend Developer in Progress', 'Continuous Improvement', 'Now',
        'I am currently improving my frontend skills by learning better component structure, responsive design, clean code, UI consistency, accessibility, and basic backend integration.', 4],
    ];
    for (const [cat, title, role, period, desc, order] of timelineSeeds) {
      await sql`
        INSERT INTO timeline_items (category, title, role, period, description, sort_order)
        VALUES (${cat}, ${title}, ${role}, ${period}, ${desc}, ${order})
      `;
    }
  }

  console.log('Seeding skills...');
  const skillSeeds = [
    ['JavaScript', 'core', 1],
    ['TypeScript', 'core', 2],
    ['ReactJS', 'core', 3],
    ['Next.js', 'core', 4],
    ['PostgreSQL', 'core', 5],
    ['Tailwind CSS', 'core', 6],
    ['Git', 'working', 7],
    ['MySQL', 'working', 8],
    ['Node.js', 'working', 9],
    ['MongoDB', 'working', 10],
    ['GitHub', 'working', 11],
    ['Vite', 'working', 12],
    ['WordPress', 'working', 13],
    ['Supabase', 'working', 14],
    ['Vercel', 'working', 15],
    ['Figma', 'working', 16],
    ['FigCraft', 'working', 17],
    ['Antigravity', 'working', 18],
    ['Fedora', 'working', 19],
    ['Bash', 'working', 20],
  ];
  for (const [name, tier, order] of skillSeeds) {
    await sql`
      INSERT INTO skills (name, tier, sort_order)
      VALUES (${name}, ${tier}, ${order})
      ON CONFLICT (name) DO NOTHING
    `;
  }

  // Seed admin user if ADMIN_EMAIL & ADMIN_PASSWORD exist
  const adminEmail = (process.env.ADMIN_EMAIL || 'dimasakbr299@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) {
    const existingAdmin = await sql`SELECT id FROM admin_users WHERE email = ${adminEmail} LIMIT 1`;
    if (existingAdmin.length === 0) {
      await sql`
        INSERT INTO admin_users (email, password_hash)
        VALUES (${adminEmail}, ${hashPassword(adminPassword)})
      `;
      console.log(`Seeded admin account for ${adminEmail}`);
    }
  }

  const [mCount, pCount, cCount, tCount, sCount] = await Promise.all([
    sql`SELECT count(*)::int AS c FROM media_files`,
    sql`SELECT count(*)::int AS c FROM projects`,
    sql`SELECT count(*)::int AS c FROM certificates`,
    sql`SELECT count(*)::int AS c FROM timeline_items`,
    sql`SELECT count(*)::int AS c FROM skills`,
  ]);

  console.log(
    `Neon DB ready! media_files=${mCount[0].c}, projects=${pCount[0].c}, certificates=${cCount[0].c}, timeline=${tCount[0].c}, skills=${sCount[0].c}`
  );
}

main().catch((err) => {
  console.error('Neon init failed:', err);
  process.exit(1);
});
