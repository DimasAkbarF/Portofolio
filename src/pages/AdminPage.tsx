import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  changeAdminPassword,
  deleteCertificate,
  deleteMediaFile,
  deleteProject,
  deleteSkill,
  deleteTimelineItem,
  fetchAuthStatus,
  fetchMediaLibrary,
  loginAdmin,
  logoutAdmin,
  setupAdminAccount,
  updateSiteSettings,
  uploadPortfolioImage,
  upsertCertificate,
  upsertProject,
  upsertSkill,
  upsertTimelineItem,
  type AuthStatus,
  type DbCertificate,
  type DbMediaFile,
  type DbProject,
  type DbSkill,
  type DbTimelineItem,
  type SiteSettings,
} from '@/lib/portfolio-api';
import { usePortfolioData } from '@/hooks/usePortfolioData';
import './admin.css';

type TabKey = 'projects' | 'certificates' | 'media' | 'timeline' | 'skills' | 'settings';

export default function AdminPage() {
  const { data, fromDatabase, refresh } = usePortfolioData();
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [email, setEmail] = useState('dimasakbr299@gmail.com');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [tab, setTab] = useState<TabKey>('projects');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [mediaFiles, setMediaFiles] = useState<DbMediaFile[]>([]);

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<string | undefined>();
  const [pSlug, setPSlug] = useState('');
  const [pTitle, setPTitle] = useState('');
  const [pDiscipline, setPDiscipline] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pTags, setPTags] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pFrameBg, setPFrameBg] = useState('#D8DDE4');
  const [pLiveUrl, setPLiveUrl] = useState('');
  const [pSourceUrl, setPSourceUrl] = useState('');
  const [pSortOrder, setPSortOrder] = useState(1);

  // Certificate form state
  const [editingCertId, setEditingCertId] = useState<string | undefined>();
  const [cTitle, setCTitle] = useState('');
  const [cIssuer, setCIssuer] = useState('');
  const [cImageUrl, setCImageUrl] = useState('');
  const [cSortOrder, setCSortOrder] = useState(1);

  // Timeline form state
  const [editingTimelineId, setEditingTimelineId] = useState<string | undefined>();
  const [tCategory, setTCategory] = useState('');
  const [tTitle, setTTitle] = useState('');
  const [tRole, setTRole] = useState('');
  const [tPeriod, setTPeriod] = useState('');
  const [tDesc, setTDesc] = useState('');
  const [tSortOrder, setTSortOrder] = useState(1);

  // Skill form state
  const [sName, setSName] = useState('');
  const [sTier, setSTier] = useState<'core' | 'working'>('core');

  // Settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const settingsForm = settingsDraft ?? data.settings;
  const setSettingsForm = (
    next: SiteSettings | ((prev: SiteSettings) => SiteSettings)
  ) => {
    setSettingsDraft((prev) => {
      const base = prev ?? data.settings;
      return typeof next === 'function' ? next(base) : next;
    });
  };

  const loadMedia = useCallback(async () => {
    try {
      const files = await fetchMediaLibrary();
      setMediaFiles(files);
    } catch {
      // Ignore if unauthenticated
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuth(status);
        if (status.authenticated) {
          void loadMedia();
        }
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(err instanceof Error ? err.message : 'Gagal menghubungi /api/auth');
      });
    return () => {
      active = false;
    };
  }, [loadMedia]);

  const flash = (type: 'ok' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setAuthError(null);
    setBusy(true);
    try {
      const res = auth.hasAdmin
        ? await loginAdmin(email, password)
        : await setupAdminAccount(email, password);
      setAuth({ hasAdmin: true, authenticated: true, email: res.email });
      setPassword('');
      await Promise.all([refresh(), loadMedia()]);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await logoutAdmin();
    setAuth((prev) => (prev ? { ...prev, authenticated: false, email: null } : null));
  };

  const handleFileUpload = async (
    file: File | undefined,
    kind: 'projects' | 'certificates' | 'avatar',
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadPortfolioImage(file, kind);
      onUrl(url);
      await loadMedia();
      flash('ok', 'Foto dikompres ke WebP & disimpan langsung ke Neon DB!');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal upload foto.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Project Handlers ---------------- */
  const resetProjectForm = () => {
    setEditingProjectId(undefined);
    setPSlug('');
    setPTitle('');
    setPDiscipline('');
    setPDesc('');
    setPTags('');
    setPImageUrl('');
    setPFrameBg('#D8DDE4');
    setPLiveUrl('');
    setPSourceUrl('');
    setPSortOrder(data.projects.length + 1);
  };

  const loadProjectToForm = (p: DbProject) => {
    setEditingProjectId(p.id);
    setPSlug(p.slug);
    setPTitle(p.title);
    setPDiscipline(p.discipline);
    setPDesc(p.description);
    setPTags(p.tags.join(', '));
    setPImageUrl(p.image_url);
    setPFrameBg(p.frame_bg || '#D8DDE4');
    setPLiveUrl(p.live_url ?? '');
    setPSourceUrl(p.source_url ?? '');
    setPSortOrder(p.sort_order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pImageUrl.trim()) {
      flash('error', 'Judul dan foto proyek wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      const slug =
        pSlug.trim() ||
        pTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      await upsertProject({
        id: editingProjectId,
        slug,
        title: pTitle.trim(),
        discipline: pDiscipline.trim() || 'Web Application',
        description: pDesc.trim(),
        tags: pTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        image_url: pImageUrl.trim(),
        frame_bg: pFrameBg,
        live_url: pLiveUrl.trim() || null,
        source_url: pSourceUrl.trim() || null,
        sort_order: Number(pSortOrder) || 0,
      });
      await refresh();
      resetProjectForm();
      flash('ok', 'Proyek berhasil disimpan ke Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan proyek.');
    } finally {
      setBusy(false);
    }
  };

  const removeProject = async (id: string) => {
    setBusy(true);
    try {
      await deleteProject(id);
      await refresh();
      flash('ok', 'Proyek dihapus dari Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus proyek.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Certificate Handlers ---------------- */
  const resetCertForm = () => {
    setEditingCertId(undefined);
    setCTitle('');
    setCIssuer('');
    setCImageUrl('');
    setCSortOrder(data.certificates.length + 1);
  };

  const loadCertToForm = (c: DbCertificate) => {
    setEditingCertId(c.id);
    setCTitle(c.title);
    setCIssuer(c.issuer);
    setCImageUrl(c.image_url);
    setCSortOrder(c.sort_order);
  };

  const saveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cImageUrl.trim()) {
      flash('error', 'Judul dan foto sertifikat wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await upsertCertificate({
        id: editingCertId,
        title: cTitle.trim(),
        issuer: cIssuer.trim(),
        image_url: cImageUrl.trim(),
        sort_order: Number(cSortOrder) || 0,
      });
      await refresh();
      resetCertForm();
      flash('ok', 'Sertifikat berhasil disimpan ke Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan sertifikat.');
    } finally {
      setBusy(false);
    }
  };

  const removeCert = async (id: string) => {
    setBusy(true);
    try {
      await deleteCertificate(id);
      await refresh();
      flash('ok', 'Sertifikat dihapus dari Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus sertifikat.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Timeline Handlers ---------------- */
  const resetTimelineForm = () => {
    setEditingTimelineId(undefined);
    setTCategory('');
    setTTitle('');
    setTRole('');
    setTPeriod('');
    setTDesc('');
    setTSortOrder(data.timeline.length + 1);
  };

  const loadTimelineToForm = (t: DbTimelineItem) => {
    setEditingTimelineId(t.id);
    setTCategory(t.category);
    setTTitle(t.title);
    setTRole(t.role);
    setTPeriod(t.period);
    setTDesc(t.description);
    setTSortOrder(t.sort_order);
  };

  const saveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    setBusy(true);
    try {
      await upsertTimelineItem({
        id: editingTimelineId,
        category: tCategory.trim() || 'Experience',
        title: tTitle.trim(),
        role: tRole.trim(),
        period: tPeriod.trim(),
        description: tDesc.trim(),
        sort_order: Number(tSortOrder) || 0,
      });
      await refresh();
      resetTimelineForm();
      flash('ok', 'Timeline disimpan ke Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan timeline.');
    } finally {
      setBusy(false);
    }
  };

  const removeTimeline = async (id: string) => {
    setBusy(true);
    try {
      await deleteTimelineItem(id);
      await refresh();
      flash('ok', 'Item timeline dihapus.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus timeline.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Skill Handlers ---------------- */
  const saveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    setBusy(true);
    try {
      await upsertSkill({
        name: sName.trim(),
        tier: sTier,
        sort_order: data.skills.length + 1,
      });
      setSName('');
      await refresh();
      flash('ok', 'Skill ditambahkan ke Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menambah skill.');
    } finally {
      setBusy(false);
    }
  };

  const removeSkill = async (skill: DbSkill) => {
    setBusy(true);
    try {
      await deleteSkill(skill.id);
      await refresh();
      flash('ok', `Skill ${skill.name} dihapus.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus skill.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Media Library Handler ---------------- */
  const removeMedia = async (id: string) => {
    setBusy(true);
    try {
      await deleteMediaFile(id);
      await loadMedia();
      flash('ok', 'Foto dihapus dari tabel media_files Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus media.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- Settings & Password Handlers ---------------- */
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSiteSettings(settingsForm);
      setSettingsDraft(null);
      await refresh();
      flash('ok', 'Pengaturan situs disimpan ke Neon DB.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      flash('error', 'Password baru minimal 8 karakter.');
      return;
    }
    setBusy(true);
    try {
      await changeAdminPassword(newPassword);
      setNewPassword('');
      flash('ok', 'Password admin berhasil diganti.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal mengganti password.');
    } finally {
      setBusy(false);
    }
  };

  /* ============================================================================
     1. LOADING / ERROR / FIRST-TIME SETUP / LOGIN GATE
     ========================================================================== */
  if (!auth) {
    return (
      <div className="admin-auth-wrap">
        <div className="admin-auth-card">
          <h1>{authError ? 'Koneksi API Gagal' : 'Menghubungkan ke Neon DB...'}</h1>
          {authError && (
            <>
              <div className="admin-banner admin-banner--error">{authError}</div>
              <Link to="/" className="admin-btn admin-btn--primary" style={{ width: '100%' }}>
                &larr; Kembali ke Portofolio
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!auth.authenticated) {
    const isFirstSetup = !auth.hasAdmin;
    return (
      <div className="admin-auth-wrap">
        <div className="admin-auth-card">
          <h1>{isFirstSetup ? 'Buat Akun Admin' : 'Admin Login'}</h1>
          <p>
            {isFirstSetup
              ? 'Neon DB sudah terhubung. Buat email & password admin pertama Anda (setelah ini pendaftaran otomatis dikunci permanen).'
              : 'Masuk untuk mengelola proyek, sertifikat, foto di Neon DB, dan pengaturan situs.'}
          </p>

          {authError && <div className="admin-banner admin-banner--error">{authError}</div>}

          <form onSubmit={handleAuthSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <div className="admin-field">
              <label htmlFor="admin-email">Email Admin</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dimasakbr299@gmail.com"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password">
                {isFirstSetup ? 'Buat Password (min. 8 karakter)' : 'Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={isFirstSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={busy}
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              {busy
                ? 'Memproses...'
                : isFirstSetup
                  ? 'Aktifkan Akun Admin & Masuk'
                  : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
            <Link to="/" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
              &larr; Kembali ke halaman utama
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
     2. AUTHENTICATED CMS DASHBOARD (NEON POSTGRES)
     ========================================================================== */
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-logo">
            <span>dimasakbar.xyz</span>
            <span className="admin-badge">Neon DB</span>
          </div>

          <ul className="admin-menu">
            <li>
              <button
                type="button"
                className={tab === 'projects' ? 'active' : undefined}
                onClick={() => setTab('projects')}
              >
                <span>Projects</span>
                <span>{data.projects.length}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={tab === 'certificates' ? 'active' : undefined}
                onClick={() => setTab('certificates')}
              >
                <span>Certificates</span>
                <span>{data.certificates.length}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={tab === 'media' ? 'active' : undefined}
                onClick={() => {
                  setTab('media');
                  void loadMedia();
                }}
              >
                <span>Media in DB</span>
                <span>{mediaFiles.length}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={tab === 'timeline' ? 'active' : undefined}
                onClick={() => setTab('timeline')}
              >
                <span>Timeline &amp; Route</span>
                <span>{data.timeline.length}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={tab === 'skills' ? 'active' : undefined}
                onClick={() => setTab('skills')}
              >
                <span>Skills</span>
                <span>{data.skills.length}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={tab === 'settings' ? 'active' : undefined}
                onClick={() => setTab('settings')}
              >
                <span>Site Settings</span>
                <span>&bull;</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="admin-sidebar-foot">
          <div style={{ padding: '0 0.5rem', wordBreak: 'break-all' }}>{auth.email}</div>
          <Link to="/">&larr; Lihat Situs Publik</Link>
          <button type="button" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {notice && (
          <div
            className={`admin-banner ${
              notice.type === 'ok' ? 'admin-banner--ok' : 'admin-banner--error'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="admin-stats">
          <div className="admin-stat">
            <small>Database</small>
            <strong>{fromDatabase ? 'Neon Live' : 'Fallback'}</strong>
          </div>
          <div className="admin-stat">
            <small>Projects</small>
            <strong>{data.projects.length}</strong>
          </div>
          <div className="admin-stat">
            <small>Certificates</small>
            <strong>{data.certificates.length}</strong>
          </div>
          <div className="admin-stat">
            <small>Photos in DB</small>
            <strong>{mediaFiles.length}</strong>
          </div>
        </div>

        {/* ==================== TAB: PROJECTS ==================== */}
        {tab === 'projects' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Projects Manager</h1>
                <p>Upload foto proyek langsung ke tabel <code>media_files</code> di Neon Postgres (otomatis kompres WebP).</p>
              </div>
              {editingProjectId && (
                <button type="button" className="admin-btn" onClick={resetProjectForm}>
                  + Mode Tambah Baru
                </button>
              )}
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>{editingProjectId ? 'Edit Project' : 'Add New Project'}</span>
              </div>
              <form className="admin-form" onSubmit={saveProject}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Title *</label>
                    <input
                      required
                      value={pTitle}
                      onChange={(e) => setPTitle(e.target.value)}
                      placeholder="MyCash"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Discipline / Category *</label>
                    <input
                      required
                      value={pDiscipline}
                      onChange={(e) => setPDiscipline(e.target.value)}
                      placeholder="Fullstack Billing & Postgres"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Slug</label>
                    <input
                      value={pSlug}
                      onChange={(e) => setPSlug(e.target.value)}
                      placeholder="auto-generated"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Sort Order</label>
                    <input
                      type="number"
                      value={pSortOrder}
                      onChange={(e) => setPSortOrder(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Description</label>
                  <textarea
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Jelaskan arsitektur, fitur, dan hasil proyek..."
                  />
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Tags (pisahkan koma)</label>
                    <input
                      value={pTags}
                      onChange={(e) => setPTags(e.target.value)}
                      placeholder="Next.js, Neon, TypeScript"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Frame Background Hex</label>
                    <input
                      value={pFrameBg}
                      onChange={(e) => setPFrameBg(e.target.value)}
                      placeholder="#D8DDE4"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Live URL</label>
                    <input
                      value={pLiveUrl}
                      onChange={(e) => setPLiveUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="admin-field">
                    <label>Source Code URL</label>
                    <input
                      value={pSourceUrl}
                      onChange={(e) => setPSourceUrl(e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Foto Proyek (Disimpan di Neon DB) *</label>
                  <div className="admin-upload-box">
                    {pImageUrl && (
                      <img src={pImageUrl} alt="Preview" className="admin-upload-preview" />
                    )}
                    <div style={{ flex: 1, minWidth: '200px', display: 'grid', gap: '0.5rem' }}>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={busy}
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], 'projects', setPImageUrl)
                        }
                      />
                      <input
                        value={pImageUrl}
                        onChange={(e) => setPImageUrl(e.target.value)}
                        placeholder="/api/media?id=..."
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
                    {busy ? 'Menyimpan...' : editingProjectId ? 'Update Project' : 'Simpan Project'}
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>Daftar Proyek ({data.projects.length})</span>
              </div>
              {data.projects.map((p) => (
                <div className="admin-list-row" key={p.id}>
                  <img src={p.image_url} alt={p.title} className="admin-thumb" />
                  <div>
                    <div className="admin-row-title">
                      #{p.sort_order} &middot; {p.title}
                    </div>
                    <div className="admin-row-sub">{p.discipline}</div>
                  </div>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => loadProjectToForm(p)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => removeProject(p.id)}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== TAB: CERTIFICATES ==================== */}
        {tab === 'certificates' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Certificates Manager</h1>
                <p>Upload foto sertifikat langsung ke Neon Postgres DB.</p>
              </div>
              {editingCertId && (
                <button type="button" className="admin-btn" onClick={resetCertForm}>
                  + Mode Tambah Baru
                </button>
              )}
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>{editingCertId ? 'Edit Certificate' : 'Add Certificate'}</span>
              </div>
              <form className="admin-form" onSubmit={saveCert}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Judul Sertifikat *</label>
                    <input
                      required
                      value={cTitle}
                      onChange={(e) => setCTitle(e.target.value)}
                      placeholder="Belajar Dasar AI"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Penerbit / Issuer *</label>
                    <input
                      required
                      value={cIssuer}
                      onChange={(e) => setCIssuer(e.target.value)}
                      placeholder="Dicoding Indonesia"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Sort Order</label>
                    <input
                      type="number"
                      value={cSortOrder}
                      onChange={(e) => setCSortOrder(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Foto Sertifikat (Disimpan di Neon DB) *</label>
                  <div className="admin-upload-box">
                    {cImageUrl && (
                      <img src={cImageUrl} alt="Preview" className="admin-upload-preview" />
                    )}
                    <div style={{ flex: 1, minWidth: '200px', display: 'grid', gap: '0.5rem' }}>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={busy}
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], 'certificates', setCImageUrl)
                        }
                      />
                      <input
                        value={cImageUrl}
                        onChange={(e) => setCImageUrl(e.target.value)}
                        placeholder="/api/media?id=..."
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
                    {busy ? 'Menyimpan...' : editingCertId ? 'Update Certificate' : 'Simpan Certificate'}
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>Daftar Sertifikat ({data.certificates.length})</span>
              </div>
              {data.certificates.map((c) => (
                <div className="admin-list-row" key={c.id}>
                  <img src={c.image_url} alt={c.title} className="admin-thumb" />
                  <div>
                    <div className="admin-row-title">{c.title}</div>
                    <div className="admin-row-sub">{c.issuer}</div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" className="admin-btn" onClick={() => loadCertToForm(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => removeCert(c.id)}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== TAB: MEDIA IN DB ==================== */}
        {tab === 'media' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Media Library (Neon Postgres)</h1>
                <p>Seluruh foto yang tersimpan di tabel <code>media_files</code> dan disajikan lewat <code>/api/media</code>.</p>
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>Total File di DB: {mediaFiles.length}</span>
              </div>
              {mediaFiles.map((file) => {
                const url = `/api/media?id=${file.id}`;
                return (
                  <div className="admin-list-row" key={file.id}>
                    <img src={url} alt={file.filename} className="admin-thumb" />
                    <div>
                      <div className="admin-row-title">{file.filename}</div>
                      <div className="admin-row-sub">
                        {(file.size_bytes / 1024).toFixed(1)} kB &middot; {file.mime_type} &middot;{' '}
                        <code>{url}</code>
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger"
                        onClick={() => removeMedia(file.id)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ==================== TAB: TIMELINE ==================== */}
        {tab === 'timeline' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Timeline &amp; Route</h1>
                <p>Kelola riwayat pendidikan, eksplorasi, dan pengalaman kerja/magang.</p>
              </div>
              {editingTimelineId && (
                <button type="button" className="admin-btn" onClick={resetTimelineForm}>
                  + Mode Tambah Baru
                </button>
              )}
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>{editingTimelineId ? 'Edit Item' : 'Add Timeline Item'}</span>
              </div>
              <form className="admin-form" onSubmit={saveTimeline}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Category</label>
                    <input
                      value={tCategory}
                      onChange={(e) => setTCategory(e.target.value)}
                      placeholder="Education / Experience"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Title *</label>
                    <input
                      required
                      value={tTitle}
                      onChange={(e) => setTTitle(e.target.value)}
                      placeholder="Universitas Pamulang"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Role</label>
                    <input
                      value={tRole}
                      onChange={(e) => setTRole(e.target.value)}
                      placeholder="Informatics Engineering Student"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Period</label>
                    <input
                      value={tPeriod}
                      onChange={(e) => setTPeriod(e.target.value)}
                      placeholder="2024 — Present"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Sort Order</label>
                    <input
                      type="number"
                      value={tSortOrder}
                      onChange={(e) => setTSortOrder(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Description</label>
                  <textarea value={tDesc} onChange={(e) => setTDesc(e.target.value)} />
                </div>
                <div>
                  <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
                    {busy ? 'Menyimpan...' : editingTimelineId ? 'Update Timeline' : 'Simpan Timeline'}
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              {data.timeline.map((item) => (
                <div className="admin-list-row admin-list-row--no-thumb" key={item.id}>
                  <div>
                    <div className="admin-row-title">
                      {item.title} &middot; <span style={{ color: '#455CE9' }}>{item.period}</span>
                    </div>
                    <div className="admin-row-sub">
                      {item.category} — {item.role}
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => loadTimelineToForm(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => removeTimeline(item.id)}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== TAB: SKILLS ==================== */}
        {tab === 'skills' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Skills Manager</h1>
                <p>Tambah atau hapus tech stack yang tampil di bagian About.</p>
              </div>
            </div>

            <div className="admin-card">
              <form className="admin-form" onSubmit={saveSkill}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Nama Skill *</label>
                    <input
                      required
                      value={sName}
                      onChange={(e) => setSName(e.target.value)}
                      placeholder="Rust / Docker / GraphQL"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tier</label>
                    <select
                      value={sTier}
                      onChange={(e) => setSTier(e.target.value as 'core' | 'working')}
                    >
                      <option value="core">Core</option>
                      <option value="working">Working</option>
                    </select>
                  </div>
                </div>
                <div>
                  <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
                    + Tambah Skill
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              {data.skills.map((skill) => (
                <div className="admin-list-row admin-list-row--no-thumb" key={skill.id}>
                  <div>
                    <div className="admin-row-title">{skill.name}</div>
                    <div className="admin-row-sub">{skill.tier}</div>
                  </div>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => removeSkill(skill)}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== TAB: SITE SETTINGS ==================== */}
        {tab === 'settings' && (
          <>
            <div className="admin-head">
              <div>
                <h1>Site Settings &amp; Security</h1>
                <p>Ubah teks Hero, Bio About, kontak, social links, avatar footer, dan password admin.</p>
              </div>
            </div>

            <div className="admin-card">
              <form className="admin-form" onSubmit={saveSettings}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Hero Status Badge</label>
                    <input
                      value={settingsForm.hero_badge}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, hero_badge: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Location Pill</label>
                    <input
                      value={settingsForm.location_text}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, location_text: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Hero Role Line 1</label>
                    <input
                      value={settingsForm.role_line_1}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, role_line_1: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Hero Role Line 2</label>
                    <input
                      value={settingsForm.role_line_2}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, role_line_2: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Hero Statement</label>
                  <textarea
                    value={settingsForm.hero_statement}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, hero_statement: e.target.value })
                    }
                  />
                </div>

                <div className="admin-field">
                  <label>About Lead Headline</label>
                  <textarea
                    value={settingsForm.about_lead}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, about_lead: e.target.value })
                    }
                  />
                </div>

                <div className="admin-field">
                  <label>About Bio Paragraph</label>
                  <textarea
                    value={settingsForm.about_bio}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, about_bio: e.target.value })
                    }
                  />
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Email</label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>GitHub URL</label>
                    <input
                      value={settingsForm.github_url}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, github_url: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Instagram URL</label>
                    <input
                      value={settingsForm.instagram_url}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Website URL</label>
                    <input
                      value={settingsForm.website_url}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, website_url: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Footer Avatar (Opsional — disimpan ke Neon DB)</label>
                  <div className="admin-upload-box">
                    {settingsForm.footer_avatar_url && (
                      <img
                        src={settingsForm.footer_avatar_url}
                        alt="Avatar"
                        className="admin-upload-preview"
                        style={{ width: '64px', height: '64px', borderRadius: '50%' }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: '200px', display: 'grid', gap: '0.5rem' }}>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={busy}
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], 'avatar', (url) =>
                            setSettingsForm((prev) => ({ ...prev, footer_avatar_url: url }))
                          )
                        }
                      />
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          style={{ flex: 1 }}
                          value={settingsForm.footer_avatar_url ?? ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              footer_avatar_url: e.target.value || null,
                            })
                          }
                          placeholder="Kosongkan untuk tanpa avatar di footer"
                        />
                        {settingsForm.footer_avatar_url && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger"
                            onClick={() =>
                              setSettingsForm({ ...settingsForm, footer_avatar_url: null })
                            }
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
                    {busy ? 'Menyimpan...' : 'Simpan Pengaturan'}
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              <div className="admin-card__head">
                <span>Ganti Password Admin</span>
              </div>
              <form className="admin-form" onSubmit={handleChangePassword}>
                <div className="admin-field">
                  <label>Password Baru (min. 8 karakter)</label>
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <button type="submit" className="admin-btn" disabled={busy}>
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
