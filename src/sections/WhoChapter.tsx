import { Magnetic } from '@/components/Magnetic';
import type { DbSkill, SiteSettings } from '@/lib/portfolio-api';

type WhoChapterProps = {
  settings: SiteSettings;
  skills: DbSkill[];
  onNavigate: (href: string, label: string) => void;
};

export function WhoChapter({ settings, skills, onNavigate }: WhoChapterProps) {
  const handleAboutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate('#route', 'Route');
  };

  return (
    <section id="about" className="section-light" aria-labelledby="about-heading">
      <h2 id="about-heading" className="sr-only">
        About Dimas Akbar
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
                aria-label="About me"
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
                  About me
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="skills-strip reveal-fade" data-reveal>
        <span className="micro-label" style={{ marginBottom: 0 }}>
          In The Kit
        </span>
        <ul className="skills-pills" aria-label="Technical skills">
          {skills.map((skill) => (
            <li key={skill.id} className="skill-tag">
              {skill.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
