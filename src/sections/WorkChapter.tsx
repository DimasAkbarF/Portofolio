import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Magnetic } from '@/components/Magnetic';
import { useLanguage } from '@/lib/i18n';
import type { DbProject } from '@/lib/portfolio-api';

type WorkChapterProps = {
  projects: DbProject[];
  githubUrl: string;
};

export function WorkChapter({ projects, githubUrl }: WorkChapterProps) {
  const { t } = useLanguage();
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [cursorActive, setCursorActive] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Dual-speed floating filmstrip cursor follower — runs ONLY while hovering work list
  useEffect(() => {
    if (!cursorActive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let modalX = pointerRef.current.x || window.innerWidth / 2;
    let modalY = pointerRef.current.y || window.innerHeight / 2;
    let viewX = modalX;
    let viewY = modalY;
    let frame = 0;

    const onMove = (e: MouseEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
    };

    const loop = () => {
      const { x: mx, y: my } = pointerRef.current;
      modalX += (mx - modalX) * 0.11;
      modalY += (my - modalY) * 0.11;
      viewX += (mx - viewX) * 0.2;
      viewY += (my - viewY) * 0.2;

      if (modalRef.current) {
        modalRef.current.style.left = `${modalX}px`;
        modalRef.current.style.top = `${modalY}px`;
      }
      if (viewRef.current) {
        viewRef.current.style.left = `${viewX}px`;
        viewRef.current.style.top = `${viewY}px`;
      }
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    frame = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [cursorActive]);

  useEffect(() => {
    if (selectedIdx === null) return;
    document.body.classList.add('is-locked');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedIdx]);

  const safeHovered = Math.min(hoveredIdx, Math.max(0, projects.length - 1));
  const selectedProject: DbProject | null =
    selectedIdx !== null ? projects[selectedIdx] ?? null : null;

  return (
    <section id="work" className="work-section" aria-labelledby="work-heading">
      <h2 id="work-heading" className="micro-label">
        {t.work.heading}
      </h2>

      {/* Dual-speed floating filmstrip modal (Desktop) */}
      <div
        ref={modalRef}
        className={`cursor-modal ${cursorActive ? 'active' : ''}`.trim()}
        aria-hidden="true"
      >
        <div
          className="cursor-filmstrip"
          style={{ transform: `translate3d(0, -${safeHovered * 310}px, 0)` }}
        >
          {projects.map((project) => (
            <div
              key={project.id}
              className="cursor-slide"
              style={{ background: project.frame_bg || '#D8DDE4' }}
            >
              <img
                src={project.image_url}
                srcSet={project.src_set}
                sizes="340px"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      <div
        ref={viewRef}
        className={`cursor-view ${cursorActive ? 'active' : ''}`.trim()}
        aria-hidden="true"
      >
        {t.work.view}
      </div>

      <div className="work-list" data-reveal onMouseLeave={() => setCursorActive(false)}>
        {projects.map((project, i) => (
          <button
            key={project.id}
            type="button"
            className="work-row reveal-stagger"
            style={{ '--enter-i': i } as CSSProperties}
            onMouseEnter={(e) => {
              pointerRef.current.x = e.clientX;
              pointerRef.current.y = e.clientY;
              setHoveredIdx(i);
              setCursorActive(true);
            }}
            onClick={() => {
              setCursorActive(false);
              setSelectedIdx(i);
            }}
          >
            <div className="work-mobile-thumb">
              <img
                src={project.image_url}
                srcSet={project.src_set}
                sizes="(max-width: 860px) 88vw, 360px"
                alt={`${project.title} project preview`}
                loading="lazy"
                decoding="async"
              />
            </div>
            <span className="work-title">{project.title}</span>
            <span className="work-cat">{project.discipline}</span>
          </button>
        ))}
      </div>

      <div className="more-work-wrap">
        <Magnetic strength={0.25} innerStrength={0.14}>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill"
          >
            <span className="btn-pill__fill" aria-hidden="true" />
            <span className="btn-pill__text magnetic-inner" data-magnetic-inner>
              {t.work.moreWork} <sup>{projects.length}</sup>
            </span>
          </a>
        </Magnetic>
      </div>

      {/* Case Study Detail Modal */}
      <div
        className={`project-dialog-backdrop ${selectedProject ? 'is-open' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        aria-hidden={!selectedProject}
        inert={!selectedProject}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedIdx(null);
        }}
      >
        {selectedProject && selectedIdx !== null && (
          <div className="project-dialog">
            <div className="dialog-top">
              <span className="micro-label" style={{ marginBottom: 0 }}>
                {String(selectedIdx + 1).padStart(2, '0')} /{' '}
                {String(projects.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="dialog-close"
                onClick={() => setSelectedIdx(null)}
                aria-label={t.work.closeDetails}
              >
                &times;
              </button>
            </div>

            <div
              className="dialog-img-frame"
              style={{ background: selectedProject.frame_bg || '#E5E7EB' }}
            >
              <img
                src={selectedProject.image_url}
                srcSet={selectedProject.src_set}
                sizes="(max-width: 760px) 90vw, 680px"
                alt={`${selectedProject.title} showcase`}
                decoding="async"
              />
            </div>

            <h3 id="project-dialog-title" className="dialog-title">
              {selectedProject.title}
            </h3>
            <p className="dialog-cat">{selectedProject.discipline}</p>
            <p className="dialog-desc">{selectedProject.description}</p>

            <ul className="skills-pills" aria-label={t.work.techUsed}>
              {selectedProject.tags.map((tag) => (
                <li key={tag} className="skill-tag">
                  {tag}
                </li>
              ))}
            </ul>

            <div className="dialog-actions">
              {selectedProject.live_url && (
                <a
                  href={selectedProject.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill"
                >
                  <span className="btn-pill__fill" aria-hidden="true" />
                  <span className="btn-pill__text">{t.work.liveWebsite} &#8599;</span>
                </a>
              )}
              {selectedProject.source_url && (
                <a
                  href={selectedProject.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill"
                >
                  <span className="btn-pill__fill" aria-hidden="true" />
                  <span className="btn-pill__text">{t.work.sourceCode} &#8599;</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
