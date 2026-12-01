import type { SimpleIcon } from 'simple-icons';
import {
  siGit,
  siGithub,
  siJavascript,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siReact,
  siTailwindcss,
  siTypescript,
  siVite,
  siWordpress,
} from 'simple-icons';

export type Skill = {
  name: string;
  icon: SimpleIcon;
  color: string;
  invertOnHover?: boolean;
};

export const topSkills: Skill[] = [
  { name: 'JavaScript', icon: siJavascript, color: '#F7DF1E' },
  { name: 'TypeScript', icon: siTypescript, color: '#3178C6' },
  { name: 'ReactJS', icon: siReact, color: '#087EA4' },
  { name: 'Next.js', icon: siNextdotjs, color: '#111111', invertOnHover: true },
  { name: 'PostgreSQL', icon: siPostgresql, color: '#4169E1' },
  { name: 'Tailwind CSS', icon: siTailwindcss, color: '#06B6D4' },
];

export const bottomSkills: Skill[] = [
  { name: 'Git', icon: siGit, color: '#F05032' },
  { name: 'MySQL', icon: siMysql, color: '#4479A1' },
  { name: 'Node.js', icon: siNodedotjs, color: '#5FA04E' },
  { name: 'MongoDB', icon: siMongodb, color: '#47A248' },
  { name: 'GitHub', icon: siGithub, color: '#181717', invertOnHover: true },
  { name: 'Vite', icon: siVite, color: '#646CFF' },
  { name: 'WordPress', icon: siWordpress, color: '#21759B' },
];

const SKILL_ICON_MAP: Record<string, Skill> = {};
for (const skill of [...topSkills, ...bottomSkills]) {
  SKILL_ICON_MAP[skill.name.toLowerCase()] = skill;
}
SKILL_ICON_MAP['react'] = topSkills[2];
SKILL_ICON_MAP['nextjs'] = topSkills[3];
SKILL_ICON_MAP['nodejs'] = bottomSkills[2];
SKILL_ICON_MAP['tailwind'] = topSkills[5];

export function getSkillIcon(name: string): Skill | null {
  return SKILL_ICON_MAP[name.trim().toLowerCase()] ?? null;
}
