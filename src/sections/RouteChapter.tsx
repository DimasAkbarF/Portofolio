import type { DbCertificate, DbTimelineItem } from '@/lib/portfolio-api';

type RouteChapterProps = {
  timeline: DbTimelineItem[];
  certificates: DbCertificate[];
};

export function RouteChapter({ timeline, certificates }: RouteChapterProps) {
  return (
    <section id="route" className="route-section" aria-labelledby="route-heading">
      <h2 id="route-heading" className="micro-label">
        Route &amp; Background
      </h2>

      <div className="route-grid" data-reveal>
        <p className="route-intro reveal-fade">
          A short record of where the work has come from. No internship line, no
          invented client list &mdash; study, practice, and the projects that actually
          happened.
        </p>

        <div>
          {timeline.map((item) => (
            <article className="timeline-row reveal-fade" key={item.id}>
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

      {certificates.length > 0 && (
        <div className="certs-strip reveal-fade" data-reveal>
          <h3 className="micro-label" style={{ marginBottom: 0 }}>
            Certificates &amp; Credentials
          </h3>

          <div className="certs-grid">
            {certificates.map((cert) => (
              <figure className="cert-card" key={cert.id}>
                <div className="cert-card__frame">
                  <img
                    src={cert.image_url}
                    alt={`${cert.title} certificate from ${cert.issuer}`}
                    width={400}
                    height={280}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  <div className="cert-card__title">{cert.title}</div>
                  <div className="cert-card__issuer">{cert.issuer}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
