import { createContext, useContext } from 'react';
import type { DbProject, DbTimelineItem, SiteSettings } from '@/lib/portfolio-api';

export type Lang = 'en' | 'id';

export const UI_COPY = {
  en: {
    skipToContent: 'Skip to content',
    nav: {
      home: 'Home',
      work: 'Work',
      about: 'About',
      route: 'Route',
      contact: 'Contact',
      menu: 'Menu',
      navigation: 'Navigation',
      socials: 'Socials',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    about: {
      heading: 'About Dimas Akbar',
      aboutMe: 'About me',
      inTheKit: 'In The Kit',
    },
    work: {
      heading: 'Recent Work',
      view: 'View',
      moreWork: 'More work',
      closeDetails: 'Close project details',
      liveWebsite: 'Live Website',
      sourceCode: 'Source Code',
      techUsed: 'Technologies used',
    },
    route: {
      heading: 'Route & Background',
      intro:
        'A short record of where the work has come from. No internship line, no invented client list — study, practice, and the projects that actually happened.',
    },
    footer: {
      title: 'Let us build the next one properly.',
      getInTouch: 'Get in touch',
      socials: 'Socials',
      emailCopied: 'Email copied:',
    },
  },
  id: {
    skipToContent: 'Langsung ke konten',
    nav: {
      home: 'Beranda',
      work: 'Proyek',
      about: 'Tentang',
      route: 'Perjalanan',
      contact: 'Kontak',
      menu: 'Menu',
      navigation: 'Navigasi',
      socials: 'Sosial',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
    },
    about: {
      heading: 'Tentang Dimas Akbar',
      aboutMe: 'Tentang saya',
      inTheKit: 'Teknologi & Tools',
    },
    work: {
      heading: 'Proyek Terbaru',
      view: 'Lihat',
      moreWork: 'Proyek lainnya',
      closeDetails: 'Tutup detail proyek',
      liveWebsite: 'Buka Website',
      sourceCode: 'Kode Sumber',
      techUsed: 'Teknologi yang digunakan',
    },
    route: {
      heading: 'Perjalanan & Latar Belakang',
      intro:
        'Catatan singkat perjalanan saya membangun karya. Tanpa daftar klien fiktif — murni kuliah, latihan mandiri, dan proyek nyata yang benar-benar dikerjakan.',
    },
    footer: {
      title: 'Mari bangun proyek berikutnya dengan rapi.',
      getInTouch: 'Hubungi saya',
      socials: 'Sosial',
      emailCopied: 'Email disalin:',
    },
  },
} as const;

export type UiCopy = (typeof UI_COPY)[Lang];

const ID_SETTINGS_OVERRIDES: Partial<SiteSettings> = {
  hero_badge: 'Teknik Informatika · Universitas Pamulang',
  hero_statement: 'Pengembang Web',
  location_text: 'Berdomisili di Indonesia',
  about_lead:
    'Saya mahasiswa Teknik Informatika yang membangun antarmuka web modern. Saya fokus pada detail yang sering terlewat: bagaimana tampilan tetap rapi di koneksi lambat, layar ponsel kecil, dan nyaman dipakai sehari-hari.',
  about_bio:
    'Dimas Akbar Faturohman adalah Web Developer sekaligus mahasiswa Teknik Informatika di Universitas Pamulang, Indonesia. Sehari-hari bekerja dengan React, TypeScript, dan Tailwind, serta di luar browser mengembangkan modul shell Android dan custom kernel.',
};

const ID_PROJECTS_BY_SLUG: Record<string, { discipline: string; description: string }> = {
  'klinik-medika': {
    discipline: 'Booking Klinik, Antrean Live & Portal',
    description:
      'Platform klinik multi-cabang modern dengan booking konsultasi dokter online, pantauan nomor antrean real-time tiap poli, ringkasan rekam medis, pengingat WhatsApp otomatis, serta portal khusus Pasien, Dokter, dan Admin.',
  },
  mycash: {
    discipline: 'Tagihan Fullstack & Supabase RLS',
    description:
      'Portal tagihan dan pembayaran web dengan dua area terpisah, Admin dan User. Admin mengelola akun dan invoice; pengguna melihat tagihan, membayar lewat QRIS (termasuk cicilan parsial), mengunggah bukti bayar, dan memantau status verifikasi. Dibangun dengan Next.js 16 App Router, Supabase (Auth, Postgres, Storage, Row Level Security), TypeScript, dan Tailwind CSS v4.',
  },
  techfix: {
    discipline: 'Platform Web, Next.js & SEO',
    description:
      'Platform layanan teknis software Android profesional dengan lapisan konsultasi langsung, dibangun memakai Next.js 15 App Router, TypeScript, dan Tailwind CSS v4: panduan layanan lengkap, pencarian real-time, FAQ aksesibel, JSON-LD, dan manifest PWA.',
  },
  tirtax: {
    discipline: 'Aplikasi Web & Desain UI',
    description:
      'Aplikasi web responsif untuk menghitung estimasi PPh Final UMKM 0,5%. Dibangun dengan React, Vite, dan Tailwind CSS, lengkap dengan perhitungan otomatis, format Rupiah, dan dukungan mode terang/gelap.',
  },
  kernel: {
    discipline: 'Kernel Android & KernelSU',
    description:
      'Mengembangkan dan mengoptimalkan custom kernel Android untuk Redmi Note 9 (Merlinx), meningkatkan performa, efisiensi daya, dan stabilitas sistem dengan dukungan KernelSU untuk AOSP Android 13–15.',
  },
  magisk: {
    discipline: 'Modul Magisk & Tuning Shell',
    description:
      'Mengembangkan modul Magisk berbasis shell untuk perangkat MediaTek yang berfokus pada responsivitas sistem, efisiensi runtime, dan performa Android harian lewat optimasi ringan tingkat sistem.',
  },
};

const ID_TIMELINE_BY_TITLE: Record<
  string,
  { category: string; title: string; role: string; period: string; description: string }
> = {
  'Universitas Pamulang': {
    category: 'Pendidikan',
    title: 'Universitas Pamulang',
    role: 'Mahasiswa Teknik Informatika',
    period: '2024 — Sekarang',
    description:
      'Saat ini menempuh studi Teknik Informatika sambil terus mengasah kemampuan pemrograman, basis data, rekayasa perangkat lunak, dan teknologi web melalui proyek nyata.',
  },
  'Web Development Learning': {
    category: 'Pembelajaran',
    title: 'Pembelajaran Web Development',
    role: 'Frontend Development',
    period: '2024 — Sekarang',
    description:
      'Mendalami pembuatan website responsif menggunakan HTML, CSS, JavaScript, React, dan Tailwind CSS dengan fokus pada struktur layout bersih, desain responsif, dan pengalaman pengguna.',
  },
  'Personal Projects': {
    category: 'Praktik',
    title: 'Proyek Pribadi',
    role: 'Eksplorasi & Implementasi',
    period: '2025 — Sekarang',
    description:
      'Membangun berbagai proyek pribadi untuk menerapkan ilmu, melatih pemecahan masalah, dan memahami proses nyata pembuatan antarmuka web modern dari desain hingga produksi.',
  },
  'Frontend Developer in Progress': {
    category: 'Fokus Saat Ini',
    title: 'Pengembangan Frontend Berkelanjutan',
    role: 'Peningkatan Berkelanjutan',
    period: 'Sekarang',
    description:
      'Terus meningkatkan kualitas kode frontend melalui arsitektur komponen yang rapi, desain responsif, aksesibilitas, performa tinggi, dan integrasi backend.',
  },
};

export function localizeSettings(settings: SiteSettings, lang: Lang): SiteSettings {
  if (lang === 'en') return settings;
  return { ...settings, ...ID_SETTINGS_OVERRIDES };
}

export function localizeProject(project: DbProject, lang: Lang): DbProject {
  if (lang === 'en') return project;
  const override = ID_PROJECTS_BY_SLUG[project.slug.toLowerCase()];
  if (!override) return project;
  return { ...project, ...override };
}

export function localizeTimelineItem(item: DbTimelineItem, lang: Lang): DbTimelineItem {
  if (lang === 'en') return item;
  const override = ID_TIMELINE_BY_TITLE[item.title];
  if (!override) return item;
  return { ...item, ...override };
}

export type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: UiCopy;
};

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: UI_COPY.en,
});

export function useLanguage() {
  return useContext(LanguageContext);
}
