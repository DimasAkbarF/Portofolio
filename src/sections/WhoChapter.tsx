import { Magnetic } from '@/components/Magnetic';
import { getSkillLogo } from '@/data/skills';
import { useLanguage } from '@/lib/i18n';
import type { DbSkill, SiteSettings } from '@/lib/portfolio-api';

type WhoChapterProps = {
  settings: SiteSettings;
  skills: DbSkill[];
  onNavigate: (href: string, label: string) => void;
};

export function WhoChapter({ settings, skills, onNavigate }: WhoChapterProps) {
  const { t } = useLanguage();

  const handleAboutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate('#route', t.nav.route);
  };

  const mid = Math.ceil(skills.length / 2);
  const rowOne = skills.slice(0, mid);
  const rowTwo = skills.slice(mid);

  const renderPill = (skill: DbSkill, key: string, duplicate = false) => {
    const meta = getSkillLogo(skill.name);
    return (
      <li
        key={key}
        className={`skill-tag ${duplicate ? 'skill-tag--dup' : ''}`.trim()}
        data-invert-hover={meta?.invertOnHover ? 'true' : undefined}
        aria-hidden={duplicate ? true : undefined}
      >
        {meta ? (
          <img
            className="skill-tag__logo"
            src={meta.logo}
            alt=""
            width={30}
            height={30}
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <span>{skill.name}</span>
      </li>
    );
  };

  return (
    <section id="about" className="section-light" aria-labelledby="about-heading">
      <h2 id="about-heading" className="sr-only">
        {t.about.heading}
      </h2>

      <div className="about-grid" data-reveal>
        <p className="about-lead reveal-fade">{settings.about_lead}</p>

        <div className="about-side">
          <p className="about-sub reveal-fade">{settings.about_bio}</p>

          <div data-dennis-about-btn>
            <Magnetic strength={0.28} innerStrength={0.18}>
              <a
                href="#route"
                className="btn-circle btn-circle--photo"
                onClick={handleAboutClick}
                aria-label={t.about.aboutMe}
              >
                <img
                  className="btn-circle__photo"
                  src={settings.footer_avatar_url || '/assets/About-studio.webp'}
                  alt="Dimas Akbar"
                  width={174}
                  height={174}
                  loading="lazy"
                  decoding="async"
                />
                <span className="btn-circle__scrim" aria-hidden="true" />
                <span className="btn-circle__fill" aria-hidden="true" />
                <span className="btn-circle__text magnetic-inner" data-magnetic-inner>
                  {t.about.aboutMe}
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="skills-strip reveal-fade" data-reveal>
        <span className="micro-label" style={{ marginBottom: 0 }}>
          {t.about.inTheKit}
        </span>

        <div className="skills-marquee-wrap" aria-label="Technical skills and tools">
          {rowOne.length > 0 && (
            <div className="skills-marquee">
              <ul className="skills-track skills-track--left">
                {rowOne.map((skill) => renderPill(skill, `r1-a-${skill.id}`))}
                {rowOne.map((skill) => renderPill(skill, `r1-b-${skill.id}`, true))}
              </ul>
            </div>
          )}

          {rowTwo.length > 0 && (
            <div className="skills-marquee">
              <ul className="skills-track skills-track--right">
                {rowTwo.map((skill) => renderPill(skill, `r2-a-${skill.id}`))}
                {rowTwo.map((skill) => renderPill(skill, `r2-b-${skill.id}`, true))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
