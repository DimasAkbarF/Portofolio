import {
  clearSessionCookie,
  createSessionCookie,
  getAuthenticatedAdmin,
  hashPassword,
  json,
  verifyPassword,
} from './_lib/auth.js';
import { getSql } from './_lib/db.js';

export async function GET(req: Request): Promise<Response> {
  try {
    const sql = getSql();
    const countRows = await sql`SELECT count(*)::int AS c FROM admin_users`;
    const hasAdmin = Number((countRows[0] as { c: number }).c) > 0;
    const admin = getAuthenticatedAdmin(req);
    return json({
      hasAdmin,
      authenticated: Boolean(admin),
      email: admin?.email ?? null,
    });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Auth check failed' },
      500
    );
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    const body = (await req.json()) as {
      action?: 'setup' | 'login' | 'change-password';
      email?: string;
      password?: string;
      newPassword?: string;
    };

    const sql = getSql();

    // First-time admin creation (permanently disabled once 1 admin exists)
    if (body.action === 'setup') {
      const countRows = await sql`SELECT count(*)::int AS c FROM admin_users`;
      if (Number((countRows[0] as { c: number }).c) > 0) {
        return json({ error: 'Admin account already exists. Please sign in.' }, 403);
      }
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';
      if (!email || !email.includes('@') || password.length < 8) {
        return json({ error: 'Email valid & password minimal 8 karakter wajib diisi.' }, 400);
      }
      await sql`
        INSERT INTO admin_users (email, password_hash)
        VALUES (${email}, ${hashPassword(password)})
      `;
      return json(
        { ok: true, email },
        201,
        { 'Set-Cookie': createSessionCookie(email) }
      );
    }

    // Change password (authenticated admin only)
    if (body.action === 'change-password') {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) return json({ error: 'Unauthorized' }, 401);
      const nextPass = body.newPassword || '';
      if (nextPass.length < 8) {
        return json({ error: 'Password baru minimal 8 karakter.' }, 400);
      }
      await sql`
        UPDATE admin_users
        SET password_hash = ${hashPassword(nextPass)}
        WHERE email = ${admin.email}
      `;
      return json({ ok: true });
    }

    // Standard login
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    if (!email || !password) {
      return json({ error: 'Email dan password wajib diisi.' }, 400);
    }

    const rows = await sql`
      SELECT email, password_hash
      FROM admin_users
      WHERE email = ${email}
      LIMIT 1
    `;
    if (rows.length === 0) {
      return json({ error: 'Email atau password salah.' }, 401);
    }

    const user = rows[0] as { email: string; password_hash: string };
    if (!verifyPassword(password, user.password_hash)) {
      return json({ error: 'Email atau password salah.' }, 401);
    }

    return json(
      { ok: true, email: user.email },
      200,
      { 'Set-Cookie': createSessionCookie(user.email) }
    );
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : 'Authentication error' },
      500
    );
  }
}

export async function DELETE(): Promise<Response> {
  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie() });
}
