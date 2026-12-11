import { useState, type CSSProperties } from 'react';
import { Magnetic } from '@/components/Magnetic';
import { useLanguage } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/portfolio-api';

type ColophonProps = {
  settings: SiteSettings;
};

export function Colophon({ settings }: ColophonProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(settings.email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const websiteLabel = settings.website_url.replace(/^https?:\/\/|\/$/g, '');

  return (
    <>
      <div className="dome-wrap" data-dennis-dome-wrap aria-hidden="true">
        <div className="dome-shape" data-dennis-dome />
      </div>

      <div className="footer-outer">
        <div className="footer-grid-bg" aria-hidden="true" />

        <footer id="contact" className="footer" data-dennis-footer data-reveal>
          <div className="footer-head reveal-stagger" style={{ '--enter-i': 0 } as CSSProperties}>
            {settings.footer_avatar_url && (
              <img
                className="footer-avatar"
                src={settings.footer_avatar_url}
                alt="Dimas Akbar"
                width={78}
                height={78}
                loading="lazy"
                decoding="async"
              />
            )}
            <h2 className="footer-title">{t.footer.title}</h2>
          </div>

          <div className="footer-divider">
            <div className="footer-cta-rail" data-dennis-cta-rail>
              <Magnetic strength={0.28} innerStrength={0.18}>
                <a
                  href={`mailto:${settings.email}`}
                  className="btn-circle btn-circle--accent"
                >
                  <span className="btn-circle__fill" aria-hidden="true" />
                  <span
                    className="btn-circle__text magnetic-inner"
                    data-magnetic-inner
                  >
                    {t.footer.getInTouch}
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="footer-pills reveal-stagger" style={{ '--enter-i': 1 } as CSSProperties}>
            <Magnetic strength={0.22} innerStrength={0.12}>
              <button
                type="button"
                className="btn-pill btn-pill--dark"
                onClick={handleCopyEmail}
              >
                <span className="btn-pill__fill" aria-hidden="true" />
                <span
                  className="btn-pill__text magnetic-inner"
                  data-magnetic-inner
                >
                  {settings.email}
                </span>
              </button>
            </Magnetic>

            <Magnetic strength={0.22} innerStrength={0.12}>
              <a
                href={settings.website_url}
                className="btn-pill btn-pill--dark"
              >
                <span className="btn-pill__fill" aria-hidden="true" />
                <span
                  className="btn-pill__text magnetic-inner"
                  data-magnetic-inner
                >
                  {websiteLabel}
                </span>
              </a>
            </Magnetic>
          </div>

          <div className="footer-meta reveal-stagger" style={{ '--enter-i': 2 } as CSSProperties}>
            <div className="meta-col">
              <small>{t.footer.socials}</small>
              <ul className="socials-list">
                <li>
                  <a
                    href={settings.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`}>Email</a>
                </li>
              </ul>
            </div>
          </div>
        </footer>
      </div>

      <div
        className={`copy-toast ${copied ? 'is-shown' : ''}`.trim()}
        role="status"
        aria-live="polite"
      >
        {t.footer.emailCopied} {settings.email}
      </div>
    </>
  );
}
