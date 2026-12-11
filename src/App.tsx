import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Curtain, type CurtainHandle } from '@/components/Curtain';
import { Folio } from '@/components/Folio';
import { LanguageProvider } from '@/components/LanguageProvider';
import { usePortfolioData } from '@/hooks/usePortfolioData';
import {
  localizeProject,
  localizeSettings,
  localizeTimelineItem,
  useLanguage,
} from '@/lib/i18n';
import { TitlePage } from '@/sections/TitlePage';
import { WhoChapter } from '@/sections/WhoChapter';
import { WorkChapter } from '@/sections/WorkChapter';
import { ProofChapter } from '@/sections/ProofChapter';
import { RouteChapter } from '@/sections/RouteChapter';
import { Colophon } from '@/sections/Colophon';

const AdminPage = lazy(() => import('@/pages/AdminPage'));

function PortfolioHomeContent() {
  const { data } = usePortfolioData();
  const { lang, t } = useLanguage();
  const curtainRef = useRef<CurtainHandle>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);

  const settings = useMemo(() => localizeSettings(data.settings, lang), [data.settings, lang]);
  const projects = useMemo(
    () => data.projects.map((p) => localizeProject(p, lang)),
    [data.projects, lang]
  );
  const timeline = useMemo(
    () => data.timeline.map((item) => localizeTimelineItem(item, lang)),
    [data.timeline, lang]
  );

  const handleIntroReveal = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleNavigate = useCallback((href: string, label: string) => {
    setDrawerOpen(false);
    curtainRef.current?.transitionTo(href, label);
  }, []);

  // Zero-reflow scroll & marquee engine + masked scroll-reveal observer
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    document.documentElement.classList.add('js-motion');

    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => revealObs.observe(el));

    const heroEl = document.getElementById('top');
    const marqueeTrack = document.querySelector<HTMLElement>('[data-dennis-marquee]');
    const aboutBtn = document.querySelector<HTMLElement>('[data-dennis-about-btn]');
    const domeWrap = document.querySelector<HTMLElement>('[data-dennis-dome-wrap]');
    const domeShape = document.querySelector<HTMLElement>('[data-dennis-dome]');
    const footer = document.querySelector<HTMLElement>('[data-dennis-footer]');
    const ctaRail = document.querySelector<HTMLElement>('[data-dennis-cta-rail]');

    let vh = window.innerHeight;
    let vw = window.innerWidth;
    let halfWidth = 0;

    let marqueeX = 0;
    let marqueeDir = -1;
    let lastY = window.scrollY;
    let targetVel = 0;
    let smoothVel = 0;
    let heroVisible = true;
    let marqueeFrame = 0;
    let scrollFrame = 0;
    let initFrame = 0;

    const measure = () => {
      vh = window.innerHeight;
      vw = window.innerWidth;
      if (marqueeTrack) halfWidth = marqueeTrack.scrollWidth / 2;
    };

    const applyScrollTransforms = () => {
      scrollFrame = 0;
      const isDesktop = vw > 860;

      if (aboutBtn && isDesktop) {
        const r = aboutBtn.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          aboutBtn.style.transform = `translate3d(0, ${(r.top / vh - 0.5) * -50}px, 0)`;
        }
      }

      if (domeWrap && domeShape) {
        const r = domeWrap.getBoundingClientRect();
        const maxDome = isDesktop ? 110 : 48;
        if (r.top < vh) {
          const p = Math.max(0, Math.min(1, (vh - r.top) / vh));
          domeShape.style.height = `${Math.max(0, maxDome * (1 - p * 1.15))}px`;
          if (footer) {
            footer.style.transform = isDesktop
              ? `translate3d(0, ${(1 - p) * -65}px, 0)`
              : 'none';
          }
          if (ctaRail) {
            ctaRail.style.transform = isDesktop
              ? `translate3d(${(1 - p) * -85}px, -50%, 0)`
              : 'none';
          }
        }
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      if (Math.abs(delta) > 0.5) {
        marqueeDir = delta > 0 ? -1 : 1;
        targetVel = Math.min(Math.abs(delta) * 0.45, 22);
      }

      if (!scrollFrame) {
        scrollFrame = requestAnimationFrame(applyScrollTransforms);
      }
    };

    const tickMarquee = () => {
      if (!heroVisible || !marqueeTrack) {
        marqueeFrame = 0;
        return;
      }

      smoothVel += (targetVel - smoothVel) * 0.1;
      targetVel *= 0.85;
      if (targetVel < 0.05) targetVel = 0;

      if (halfWidth > 0) {
        marqueeX += marqueeDir * (1.15 + smoothVel);
        if (marqueeX <= -halfWidth) marqueeX += halfWidth;
        if (marqueeX >= 0) marqueeX -= halfWidth;
        marqueeTrack.style.transform = `translate3d(${marqueeX}px, 0, 0)`;
      }

      marqueeFrame = requestAnimationFrame(tickMarquee);
    };

    const startMarquee = () => {
      if (!marqueeFrame && heroVisible && marqueeTrack) {
        marqueeFrame = requestAnimationFrame(tickMarquee);
      }
    };

    const heroObs = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
        if (heroVisible) {
          startMarquee();
        } else if (marqueeFrame) {
          cancelAnimationFrame(marqueeFrame);
          marqueeFrame = 0;
        }
      },
      { threshold: 0 }
    );
    if (heroEl) heroObs.observe(heroEl);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    initFrame = requestAnimationFrame(() => {
      measure();
      startMarquee();
    });

    return () => {
      cancelAnimationFrame(initFrame);
      cancelAnimationFrame(marqueeFrame);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      revealObs.disconnect();
      heroObs.disconnect();
      document.documentElement.classList.remove('js-motion');
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.skipToContent}
      </a>

      <Curtain ref={curtainRef} onIntroReveal={handleIntroReveal} />

      <Folio
        isOpen={drawerOpen}
        onOpenChange={setDrawerOpen}
        onNavigate={handleNavigate}
      />

      <TitlePage
        settings={settings}
        revealed={heroRevealed}
        onNavigate={handleNavigate}
        onOpenMenu={() => setDrawerOpen(true)}
      />

      <main id="main-content" tabIndex={-1}>
        <WhoChapter
          settings={settings}
          skills={data.skills}
          onNavigate={handleNavigate}
        />
        <WorkChapter projects={projects} githubUrl={settings.github_url} />
        <ProofChapter projects={projects} certificates={data.certificates} />
        <RouteChapter timeline={timeline} />
      </main>

      <Colophon settings={settings} />
    </>
  );
}

function PortfolioHome() {
  return (
    <LanguageProvider>
      <PortfolioHomeContent />
    </LanguageProvider>
  );
}

export default function App() {
  const isAdminRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              background: '#141516',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Loading Admin...
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    );
  }

  return <PortfolioHome />;
}
