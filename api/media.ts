import { getAuthenticatedAdmin, json } from './_lib/auth.js';
import { getSql } from './_lib/db.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_MIME = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/gif', 'image/svg+xml']);
const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

export async function GET(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    // List all media metadata (admin only) when ?list=1 is requested
    if (url.searchParams.get('list') === '1') {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) return json({ error: 'Unauthorized' }, 401);
      const sql = getSql();
      const files = await sql`
        SELECT id, slug, filename, mime_type, size_bytes, created_at
        FROM media_files
        ORDER BY created_at DESC
      `;
      return json({ files });
    }

    if (!id || !UUID_RE.test(id)) {
      return json({ error: 'Invalid media id' }, 400);
    }

    const sql = getSql();
    const rows = await sql`
      SELECT mime_type, data_base64
      FROM media_files
      WHERE id = ${id}
      LIMIT 1
    `;
    if (rows.length === 0) {
      return json({ error: 'Media not found' }, 404);
    }

    const row = rows[0] as { mime_type: string; data_base64: string };
    const bytes = Buffer.from(row.data_base64, 'base64');

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': row.mime_type || 'image/webp',
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Failed to serve media' },
      500
    );
  }
}

export async function POST(req: Request): Promise<Response> {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) return json({ error: 'Unauthorized' }, 401);

  try {
    const body = (await req.json()) as {
      filename?: string;
      mime_type?: string;
      data_base64?: string;
    };

    const mime = body.mime_type || 'image/webp';
    if (!ALLOWED_MIME.has(mime)) {
      return json({ error: 'Unsupported image format' }, 400);
    }
    if (!body.data_base64) {
      return json({ error: 'Missing image payload' }, 400);
    }

    // Strip data URL prefix if sent
    const cleaned = body.data_base64.includes(',')
      ? body.data_base64.split(',')[1]
      : body.data_base64;

    const bytes = Buffer.from(cleaned, 'base64');
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
      return json({ error: 'Image size must be between 1 byte and 3 MB' }, 400);
    }

    const safeName = (body.filename || 'upload.webp').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    const sql = getSql();
    const inserted = await sql`
      INSERT INTO media_files (filename, mime_type, data_base64, size_bytes)
      VALUES (${safeName}, ${mime}, ${cleaned}, ${bytes.byteLength})
      RETURNING id, filename, mime_type, size_bytes, created_at
    `;

    const media = inserted[0] as { id: string };
    return json({
      id: media.id,
      url: `/api/media?id=${media.id}`,
      size_bytes: bytes.byteLength,
    }, 201);
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Failed to store media in Neon DB' },
      500
    );
  }
}

export async function DELETE(req: Request): Promise<Response> {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) return json({ error: 'Unauthorized' }, 401);

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id || !UUID_RE.test(id)) {
      return json({ error: 'Invalid media id' }, 400);
    }
    const sql = getSql();
    await sql`DELETE FROM media_files WHERE id = ${id}`;
    return json({ ok: true });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Failed to delete media' },
      500
    );
  }
}
