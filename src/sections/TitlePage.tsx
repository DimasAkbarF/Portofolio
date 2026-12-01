import { Magnetic } from '@/components/Magnetic';
import { TextScramble } from '@/components/TextScramble';
import type { SiteSettings } from '@/lib/portfolio-api';

type TitlePageProps = {
  settings: SiteSettings;
  revealed?: boolean;
  onNavigate: (href: string, label: string) => void;
  onOpenMenu: () => void;
};

export function TitlePage({ settings, revealed = false, onNavigate, onOpenMenu }: TitlePageProps) {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string, label: string) => {
    e.preventDefault();
    onNavigate(href, label);
  };

  const locationParts = settings.location_text.split(' in ');

  return (
    <header id="top" className="hero">
      <div className="hero-grid-bg" aria-hidden="true" />

      <nav className="nav" aria-label="Top navigation">
        <ul className="nav-links">
          <li>
            <Magnetic strength={0.24}>
              <a href="#work" onClick={(e) => handleLink(e, '#work', 'Work')}>
                Work
              </a>
            </Magnetic>
          </li>
          <li>
            <Magnetic strength={0.24}>
              <a href="#about" onClick={(e) => handleLink(e, '#about', 'About')}>
                About
              </a>
            </Magnetic>
          </li>
          <li>
            <Magnetic strength={0.24}>
              <a href="#route" onClick={(e) => handleLink(e, '#route', 'Route')}>
                Route
              </a>
            </Magnetic>
          </li>
          <li>
            <Magnetic strength={0.24}>
              <a href="#contact" onClick={(e) => handleLink(e, '#contact', 'Contact')}>
                Contact
              </a>
            </Magnetic>
          </li>
        </ul>

        <button
          type="button"
          className="nav-mobile-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          Menu
        </button>
      </nav>

      <div className="hero-center">
        <span className="status-chip">
          <span className="status-dot" aria-hidden="true" />
          <TextScramble
            text={settings.hero_badge}
            trigger={revealed}
            delay={40}
            duration={720}
          />
        </span>
        <p className="hero-statement">
          <TextScramble
            text={settings.hero_statement}
            trigger={revealed}
            delay={140}
            duration={920}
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
                in {locationParts[1]}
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
