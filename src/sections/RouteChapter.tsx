import type { CSSProperties } from 'react';
import { useLanguage } from '@/lib/i18n';
import type { DbTimelineItem } from '@/lib/portfolio-api';

type RouteChapterProps = {
  timeline: DbTimelineItem[];
};

export function RouteChapter({ timeline }: RouteChapterProps) {
  const { t } = useLanguage();

  return (
    <section id="route" className="route-section" aria-labelledby="route-heading">
      <h2 id="route-heading" className="micro-label">
        {t.route.heading}
      </h2>

      <div className="route-grid" data-reveal>
        <p className="route-intro reveal-fade">{t.route.intro}</p>

        <div>
          {timeline.map((item, idx) => (
            <article
              className="timeline-row reveal-stagger"
              style={{ '--enter-i': idx } as CSSProperties}
              key={item.id}
            >
              <div className="timeline-meta">
                <span>{item.category}</span>
                <span>{item.period}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="timeline-role">{item.role}</p>
              <p className="timeline-desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
