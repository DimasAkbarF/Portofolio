import { json } from './_lib/auth.js';
import { getSql } from './_lib/db.js';

export async function GET(): Promise<Response> {
  try {
    const sql = getSql();
    const [settingsRows, projects, certificates, timeline, skills] = await Promise.all([
      sql`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`,
      sql`SELECT id, slug, title, discipline, description, tags, image_url, frame_bg, live_url, source_url, sort_order FROM projects ORDER BY sort_order ASC, created_at ASC`,
      sql`SELECT id, title, issuer, image_url, sort_order FROM certificates ORDER BY sort_order ASC, created_at ASC`,
      sql`SELECT id, category, title, role, period, description, sort_order FROM timeline_items ORDER BY sort_order ASC, created_at ASC`,
      sql`SELECT id, name, tier, sort_order FROM skills ORDER BY sort_order ASC, created_at ASC`,
    ]);

    return json(
      {
        settings: settingsRows[0] ?? null,
        projects,
        certificates,
        timeline,
        skills,
      },
      200,
      { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60' }
    );
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Failed to load portfolio data' },
      500
    );
  }
}
