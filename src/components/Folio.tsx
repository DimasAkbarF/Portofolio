import { useCallback, useEffect, useRef, useState } from 'react';
import { Magnetic } from '@/components/Magnetic';

type NavItem = {
  id: string;
  href: string;
  label: string;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'top', href: '#top', label: 'Home' },
  { id: 'work', href: '#work', label: 'Work' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'route', href: '#route', label: 'Route' },
  { id: 'contact', href: '#contact', label: 'Contact' },
];

type FolioProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (href: string, label: string) => void;
};

/**
 * Floating magnetic hamburger + elastic curved SVG right drawer.
 * Appears smoothly once the viewport scrolls past the top hero threshold.
 */
export function Folio({ isOpen, onOpenChange, onNavigate }: FolioProps) {
  const [fabVisible, setFabVisible] = useState(false);
  const [activeId, setActiveId] = useState('top');
  const curvePathRef = useRef<SVGPathElement>(null);
  const curveFrameRef = useRef(0);

  const animateCurve = useCallback((fromX: number, toX: number, duration: number) => {
    cancelAnimationFrame(curveFrameRef.current);
    const pathEl = curvePathRef.current;
    if (!pathEl) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pathEl.setAttribute('d', 'M120,0 L120,1000 L120,1000 Q120,500 120,0 Z');
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const cx = fromX + (toX - fromX) * ease;
      pathEl.setAttribute('d', `M120,0 L120,1000 L120,1000 Q${cx},500 120,0 Z`);
      if (t < 1) {
        curveFrameRef.current = requestAnimationFrame(tick);
      }
    };
    curveFrameRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('is-locked');
      animateCurve(-90, 120, 800);
    } else {
      document.body.classList.remove('is-locked');
      animateCurve(120, -90, 650);
    }
    return () => cancelAnimationFrame(curveFrameRef.current);
  }, [isOpen, animateCurve]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setFabVisible(y > 140);

        const mid = window.innerHeight * 0.4;
        let current = 'top';
        for (const item of NAV_ITEMS) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= mid) {
            current = item.id;
          }
        }
        setActiveId(current);
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onOpenChange(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onOpenChange]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    e.preventDefault();
    onOpenChange(false);
    onNavigate(item.href, item.label);
  };

  return (
    <>
      <div
        className={`menu-fab ${fabVisible ? 'is-visible' : ''} ${isOpen ? 'is-open' : ''}`.trim()}
      >
        <Magnetic strength={0.22} innerStrength={0.14}>
          <button
            type="button"
            style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="site-drawer"
            onClick={() => onOpenChange(!isOpen)}
          >
            <span className="menu-fab__bars magnetic-inner" data-magnetic-inner>
              <span />
              <span />
            </span>
          </button>
        </Magnetic>
      </div>

      <div
        className={`drawer-backdrop ${isOpen ? 'is-open' : ''}`.trim()}
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      <aside
        id="site-drawer"
        className={`drawer ${isOpen ? 'is-open' : ''}`.trim()}
        aria-label="Site navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="drawer__grid" aria-hidden="true" />
        <svg
          className="drawer__curve"
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path ref={curvePathRef} d="M120,0 L120,1000 L120,1000 Q-90,500 120,0 Z" />
        </svg>

        <div className="drawer__content">
          <div className="drawer__label">Navigation</div>
          <nav aria-label="Primary drawer">
            <ul className="drawer__nav">
              {NAV_ITEMS.map((item) => (
                <li key={item.id} className={activeId === item.id ? 'is-active' : undefined}>
                  <span className="drawer__dot" aria-hidden="true" />
                  <a href={item.href} onClick={(e) => handleNavClick(e, item)}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="drawer__foot">
          <small>Socials</small>
          <ul className="drawer__socials">
            <li>
              <a
                href="https://github.com/DimasAkbarF"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/dimasakbr29"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a href="https://dimasakbar.xyz/">dimasakbar.xyz</a>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
}
