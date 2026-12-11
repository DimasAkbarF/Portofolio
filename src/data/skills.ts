export type SkillLogo = {
  name: string;
  logo: string;
  invertOnHover?: boolean;
};

export const topSkills: SkillLogo[] = [
  { name: 'JavaScript', logo: '/assets/logos/javascript.svg' },
  { name: 'TypeScript', logo: '/assets/logos/typescript.svg' },
  { name: 'ReactJS', logo: '/assets/logos/react.svg' },
  { name: 'Next.js', logo: '/assets/logos/nextjs.svg', invertOnHover: true },
  { name: 'Tailwind CSS', logo: '/assets/logos/tailwindcss.svg' },
  { name: 'Node.js', logo: '/assets/logos/nodejs.svg' },
  { name: 'Vite', logo: '/assets/logos/vite.svg' },
  { name: 'WordPress', logo: '/assets/logos/wordpress.svg' },
  { name: 'PostgreSQL', logo: '/assets/logos/postgresql.svg' },
  { name: 'MySQL', logo: '/assets/logos/mysql.svg' },
];

export const bottomSkills: SkillLogo[] = [
  { name: 'MongoDB', logo: '/assets/logos/mongodb.svg' },
  { name: 'Supabase', logo: '/assets/logos/supabase.svg' },
  { name: 'Vercel', logo: '/assets/logos/vercel.svg', invertOnHover: true },
  { name: 'Git', logo: '/assets/logos/git.svg' },
  { name: 'GitHub', logo: '/assets/logos/github.svg', invertOnHover: true },
  { name: 'Figma', logo: '/assets/logos/figma.svg' },
  { name: 'FigCraft', logo: '/assets/logos/figcraft.svg' },
  { name: 'Antigravity', logo: '/assets/logos/antigravity.webp' },
  { name: 'Fedora', logo: '/assets/logos/fedora.svg' },
  { name: 'Bash', logo: '/assets/logos/bash.svg' },
];

const SKILL_LOGO_MAP: Record<string, SkillLogo> = {};
for (const skill of [...topSkills, ...bottomSkills]) {
  SKILL_LOGO_MAP[skill.name.toLowerCase()] = skill;
}
SKILL_LOGO_MAP['react'] = topSkills[2];
SKILL_LOGO_MAP['nextjs'] = topSkills[3];
SKILL_LOGO_MAP['tailwind'] = topSkills[4];
SKILL_LOGO_MAP['nodejs'] = topSkills[5];
SKILL_LOGO_MAP['gnu bash'] = bottomSkills[9];
SKILL_LOGO_MAP['shell'] = bottomSkills[9];

export function getSkillLogo(name: string): SkillLogo | null {
  return SKILL_LOGO_MAP[name.trim().toLowerCase()] ?? null;
}
