import { LanguageSwitch } from '@/components/LanguageProvider';
import { Magnetic } from '@/components/Magnetic';
import { TextScramble } from '@/components/TextScramble';
import { useLanguage } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/portfolio-api';

type TitlePageProps = {
  settings: SiteSettings;
  revealed?: boolean;
  onNavigate: (href: string, label: string) => void;
  onOpenMenu: () => void;
};

export function TitlePage({ settings, revealed = false, onNavigate, onOpenMenu }: TitlePageProps) {
  const { t } = useLanguage();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string, label: string) => {
    e.preventDefault();
    onNavigate(href, label);
  };

  const locSep = settings.location_text.includes(' di ') ? ' di ' : ' in ';
  const locationParts = settings.location_text.split(locSep);

  return (
    <header id="top" className="hero">
      <div className="hero-grid-bg" aria-hidden="true" />

      <nav className="nav" aria-label="Top navigation">
        <LanguageSwitch />

        <div className="nav-right">
          <ul className="nav-links">
            <li>
              <Magnetic strength={0.24}>
                <a href="#work" onClick={(e) => handleLink(e, '#work', t.nav.work)}>
                  {t.nav.work}
                </a>
              </Magnetic>
            </li>
            <li>
              <Magnetic strength={0.24}>
                <a href="#about" onClick={(e) => handleLink(e, '#about', t.nav.about)}>
                  {t.nav.about}
                </a>
              </Magnetic>
            </li>
            <li>
              <Magnetic strength={0.24}>
                <a href="#route" onClick={(e) => handleLink(e, '#route', t.nav.route)}>
                  {t.nav.route}
                </a>
              </Magnetic>
            </li>
            <li>
              <Magnetic strength={0.24}>
                <a href="#contact" onClick={(e) => handleLink(e, '#contact', t.nav.contact)}>
                  {t.nav.contact}
                </a>
              </Magnetic>
            </li>
          </ul>

          <button
            type="button"
            className="nav-mobile-btn"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
          >
            {t.nav.menu}
          </button>
        </div>
      </nav>

      <div className="hero-center">
        <span className="status-chip">
          <span className="status-dot" aria-hidden="true" />
          <TextScramble
            text={settings.hero_badge}
            trigger={revealed}
            delay={380}
            duration={850}
          />
        </span>
        <p className="hero-statement">
          <TextScramble
            text={settings.hero_statement}
            trigger={revealed}
            delay={460}
            duration={1150}
            replayOnHover
          />
        </p>
      </div>

      <div className="hero-mid">
        <div className="location-pill">
          <span>
            {locationParts.length === 2 ? (
              <>
                {locationParts[0]}
                <br />
                {locSep.trim()} {locationParts[1]}
              </>
            ) : (
              settings.location_text
            )}
          </span>
          <div className="globe-circle" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4.5" ry="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M3.6 7.5h16.8M3.6 16.5h16.8" />
            </svg>
          </div>
        </div>
      </div>

      <div className="marquee-wrap">
        <div className="marquee-track" data-dennis-marquee>
          <h1 className="marquee-item">Dimas Akbar &mdash;</h1>
          <span className="marquee-item" aria-hidden="true">
            Dimas Akbar &mdash;
          </span>
          <span className="marquee-item" aria-hidden="true">
            Dimas Akbar &mdash;
          </span>
          <span className="marquee-item" aria-hidden="true">
            Dimas Akbar &mdash;
          </span>
        </div>
      </div>
    </header>
  );
}
