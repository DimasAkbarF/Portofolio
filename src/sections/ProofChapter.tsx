import type { DbCertificate, DbProject } from '@/lib/portfolio-api';

const CERT_TINTS = ['#ECEAE6', '#E5E7EB', '#EAECEF', '#ECEAE6', '#E5E7EB'];

type ProofChapterProps = {
  projects: DbProject[];
  certificates: DbCertificate[];
};

/**
 * Dual-row continuous opposite-direction marquee showcase:
 * - Top row (Projects) glides smoothly to the left.
 * - Bottom row (Certificates) glides smoothly to the right.
 * Duplicated tracks ensure a seamless infinite loop with zero edge gaps.
 */
export function ProofChapter({ projects, certificates }: ProofChapterProps) {
  if (projects.length === 0 && certificates.length === 0) return null;

  const projectTiles = projects.map((p) => ({
    key: p.id,
    src: p.image_url,
    alt: `${p.title} project preview`,
    tint: p.frame_bg || '#D8DDE4',
  }));

  const certTiles = certificates.map((c, i) => ({
    key: c.id,
    src: c.image_url,
    alt: `${c.title} certificate from ${c.issuer}`,
    tint: CERT_TINTS[i % CERT_TINTS.length],
  }));

  return (
    <section
      id="proof"
      className="showcase-band"
      aria-label="Visual archive of projects and certificates"
    >
      {projectTiles.length > 0 && (
        <div className="showcase-marquee">
          <div className="showcase-track showcase-track--left">
            {[0, 1].map((copy) =>
              projectTiles.map((tile) => (
                <div
                  key={`p-${copy}-${tile.key}`}
                  className="showcase-tile"
                  style={{ background: tile.tint }}
                  aria-hidden={copy === 1 ? true : undefined}
                >
                  <img
                    src={tile.src}
                    alt={copy === 0 ? tile.alt : ''}
                    width={400}
                    height={250}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {certTiles.length > 0 && (
        <div className="showcase-marquee">
          <div className="showcase-track showcase-track--right">
            {[0, 1].map((copy) =>
              certTiles.map((tile) => (
                <div
                  key={`c-${copy}-${tile.key}`}
                  className="showcase-tile showcase-tile--cert"
                  style={{ background: tile.tint }}
                  aria-hidden={copy === 1 ? true : undefined}
                >
                  <img
                    src={tile.src}
                    alt={copy === 0 ? tile.alt : ''}
                    width={400}
                    height={250}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
