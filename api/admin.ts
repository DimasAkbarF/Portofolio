import { getAuthenticatedAdmin, json } from './_lib/auth.js';
import { getSql } from './_lib/db.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request): Promise<Response> {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) return json({ error: 'Unauthorized' }, 401);

  try {
    const body = (await req.json()) as {
      entity?: string;
      data?: Record<string, unknown>;
    };
    const sql = getSql();
    const d = body.data ?? {};

    switch (body.entity) {
      case 'settings': {
        await sql`
          INSERT INTO site_settings (
            id, hero_badge, hero_statement, role_line_1, role_line_2, location_text,
            about_lead, about_bio, email, github_url, instagram_url, website_url,
            footer_avatar_url, updated_at
          )
          VALUES (
            1,
            ${String(d.hero_badge ?? '')},
            ${String(d.hero_statement ?? '')},
            ${String(d.role_line_1 ?? '')},
            ${String(d.role_line_2 ?? '')},
            ${String(d.location_text ?? '')},
            ${String(d.about_lead ?? '')},
            ${String(d.about_bio ?? '')},
            ${String(d.email ?? '')},
            ${String(d.github_url ?? '')},
            ${String(d.instagram_url ?? '')},
            ${String(d.website_url ?? '')},
            ${d.footer_avatar_url ? String(d.footer_avatar_url) : null},
            now()
          )
          ON CONFLICT (id) DO UPDATE SET
            hero_badge = EXCLUDED.hero_badge,
            hero_statement = EXCLUDED.hero_statement,
            role_line_1 = EXCLUDED.role_line_1,
            role_line_2 = EXCLUDED.role_line_2,
            location_text = EXCLUDED.location_text,
            about_lead = EXCLUDED.about_lead,
            about_bio = EXCLUDED.about_bio,
            email = EXCLUDED.email,
            github_url = EXCLUDED.github_url,
            instagram_url = EXCLUDED.instagram_url,
            website_url = EXCLUDED.website_url,
            footer_avatar_url = EXCLUDED.footer_avatar_url,
            updated_at = now()
        `;
        return json({ ok: true });
      }

      case 'project': {
        const id = typeof d.id === 'string' && UUID_RE.test(d.id) ? d.id : null;
        const tags = Array.isArray(d.tags) ? d.tags.map(String) : [];
        const slug = String(d.slug ?? '').trim();
        const title = String(d.title ?? '').trim();
        const discipline = String(d.discipline ?? 'Web Application').trim();
        const description = String(d.description ?? '').trim();
        const imageUrl = String(d.image_url ?? '').trim();
        const frameBg = String(d.frame_bg ?? '#D8DDE4').trim();
        const liveUrl = d.live_url ? String(d.live_url).trim() : null;
        const sourceUrl = d.source_url ? String(d.source_url).trim() : null;
        const sortOrder = Number(d.sort_order ?? 0);

        if (!title || !imageUrl) {
          return json({ error: 'Judul dan foto proyek wajib diisi.' }, 400);
        }

        if (id) {
          await sql`
            UPDATE projects
            SET slug = ${slug}, title = ${title}, discipline = ${discipline},
                description = ${description}, tags = ${tags}, image_url = ${imageUrl},
                frame_bg = ${frameBg}, live_url = ${liveUrl}, source_url = ${sourceUrl},
                sort_order = ${sortOrder}
            WHERE id = ${id}
          `;
        } else {
          await sql`
            INSERT INTO projects (slug, title, discipline, description, tags, image_url, frame_bg, live_url, source_url, sort_order)
            VALUES (${slug}, ${title}, ${discipline}, ${description}, ${tags}, ${imageUrl}, ${frameBg}, ${liveUrl}, ${sourceUrl}, ${sortOrder})
          `;
        }
        return json({ ok: true });
      }

      case 'certificate': {
        const id = typeof d.id === 'string' && UUID_RE.test(d.id) ? d.id : null;
        const title = String(d.title ?? '').trim();
        const issuer = String(d.issuer ?? '').trim();
        const imageUrl = String(d.image_url ?? '').trim();
        const sortOrder = Number(d.sort_order ?? 0);

        if (!title || !imageUrl) {
          return json({ error: 'Judul dan foto sertifikat wajib diisi.' }, 400);
        }

        if (id) {
          await sql`
            UPDATE certificates
            SET title = ${title}, issuer = ${issuer}, image_url = ${imageUrl}, sort_order = ${sortOrder}
            WHERE id = ${id}
          `;
        } else {
          await sql`
            INSERT INTO certificates (title, issuer, image_url, sort_order)
            VALUES (${title}, ${issuer}, ${imageUrl}, ${sortOrder})
          `;
        }
        return json({ ok: true });
      }

      case 'timeline': {
        const id = typeof d.id === 'string' && UUID_RE.test(d.id) ? d.id : null;
        const category = String(d.category ?? 'Experience').trim();
        const title = String(d.title ?? '').trim();
        const role = String(d.role ?? '').trim();
        const period = String(d.period ?? '').trim();
        const description = String(d.description ?? '').trim();
        const sortOrder = Number(d.sort_order ?? 0);

        if (!title) return json({ error: 'Judul timeline wajib diisi.' }, 400);

        if (id) {
          await sql`
            UPDATE timeline_items
            SET category = ${category}, title = ${title}, role = ${role},
                period = ${period}, description = ${description}, sort_order = ${sortOrder}
            WHERE id = ${id}
          `;
        } else {
          await sql`
            INSERT INTO timeline_items (category, title, role, period, description, sort_order)
            VALUES (${category}, ${title}, ${role}, ${period}, ${description}, ${sortOrder})
          `;
        }
        return json({ ok: true });
      }

      case 'skill': {
        const name = String(d.name ?? '').trim();
        const tier = d.tier === 'working' ? 'working' : 'core';
        const sortOrder = Number(d.sort_order ?? 0);
        if (!name) return json({ error: 'Nama skill wajib diisi.' }, 400);
        await sql`
          INSERT INTO skills (name, tier, sort_order)
          VALUES (${name}, ${tier}, ${sortOrder})
          ON CONFLICT (name) DO UPDATE SET tier = EXCLUDED.tier, sort_order = EXCLUDED.sort_order
        `;
        return json({ ok: true });
      }

      default:
        return json({ error: 'Unknown entity' }, 400);
    }
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Database save error' },
      500
    );
  }
}

export async function DELETE(req: Request): Promise<Response> {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) return json({ error: 'Unauthorized' }, 401);

  try {
    const url = new URL(req.url);
    const entity = url.searchParams.get('entity');
    const id = url.searchParams.get('id');
    if (!id || !UUID_RE.test(id)) {
      return json({ error: 'Invalid record id' }, 400);
    }

    const sql = getSql();
    switch (entity) {
      case 'project':
        await sql`DELETE FROM projects WHERE id = ${id}`;
        break;
      case 'certificate':
        await sql`DELETE FROM certificates WHERE id = ${id}`;
        break;
      case 'timeline':
        await sql`DELETE FROM timeline_items WHERE id = ${id}`;
        break;
      case 'skill':
        await sql`DELETE FROM skills WHERE id = ${id}`;
        break;
      default:
        return json({ error: 'Unknown entity' }, 400);
    }
    return json({ ok: true });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Database delete error' },
      500
    );
  }
}
