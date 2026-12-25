// SEO Service By Ajay — CMS 2.0 API (single endpoint, ?action=...).
// Public GET/POST actions + role-checked admin actions. See _lib.js for
// DB (Vercel Blob, rev-guarded), sessions, migration and HTML sanitizer.
// Roles: administrator = all; editor = content (pages/posts/services/
// industries/categories/tags/media/comments/doctors/leads/corrections/menus),
// not users/settings/appearance/tools/backup; author = own posts + own media.
import crypto from 'node:crypto';
import * as L from './_lib.js';
const { readDb, writeDb, makeSession, checkSession, sessionCookie, hashPassword,
  json, readBody, slugify, id, clean, put, get, del, sanitizeHtml, seoDefault,
  logActivity, isLivePost, ensureCms, clone, validateBuilder, cleanH1, DOCTOR_PLANS, addDays, addYears,
  isDoctorActive, doctorExpired, doctorComputed } = L;

const rate = new Map();
function rateLimited(req, key, limit) {
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const k = key + ':' + ip, now = Date.now();
  const arr = (rate.get(k) || []).filter(t => now - t < 3600 * 1000);
  arr.push(now); rate.set(k, arr);
  if (rate.size > 5000) rate.clear();
  return arr.length > limit;
}
function publicDoctor(d) {
  return { id: d.id, slug: d.slug, name: d.name, degree: d.degree, specialty: d.specialty,
    chamber: d.chamber, area: d.area, district: d.district, country: d.country,
    phone: d.phone, whatsapp: d.whatsapp || '', website: d.website || '',
    facebook: d.facebook || '', linkedin: d.linkedin || '', youtube: d.youtube || '',
    instagram: d.instagram || '', x: d.x || '', gbp: d.gbp || '',
    googleMaps: d.googleMaps || '', consultationFee: d.consultationFee || '',
    onlineConsultation: !!d.onlineConsultation,
    verified: !!d.verified, featured: !!d.featured, hasPhoto: !!d.photoPath };
}
function doctorUrl(v, label) {
  const raw = clean(v, 500);
  if (!raw) return '';
  const withProto = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
  try {
    const u = new URL(withProto);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.'))
      throw new Error('bad');
    return u.toString();
  } catch (e) {
    const err = new Error('Invalid ' + label + ' URL. Please paste a full link like https://example.com');
    err.status = 400; throw err;
  }
}
function publicUser(u) {
  if (!u) return null;
  return { id: u.id, username: u.username, email: u.email || '', displayName: u.displayName || '',
    role: u.role, createdAt: u.createdAt || null };
}
function maskedSettings(db) {
  const s = clone(db.settings);
  const passSet = !!(s.smtp && s.smtp.pass);
  if (s.smtp) s.smtp.pass = '';
  s.smtpPassSet = passSet;
  if (s.seoGlobal) { // admin UI aliases
    s.seoGlobal.indexNowKey = s.indexNowKey || '';
    const lb = s.seoGlobal.localBusiness || {};
    s.seoGlobal.localSeo = { businessName: lb.name || '', businessType: lb.type || 'Organization', phone: lb.phone || '', address: lb.address || '' };
  }
  return s;
}
function cleanPath(p) {
  return String(p || '').trim().replace(/^\/+|\/+$/g, '')
    .split('/').map(seg => slugify(seg)).filter(Boolean).join('/');
}
function cleanUrl(v, max) {
  const s = clean(v, max || 500);
  if (!s) return '';
  if (/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(s)) return s;
  return '';
}
function cleanSeo(input, existing) {
  const base = seoDefault(existing);
  if (!input || typeof input !== 'object') return base;
  for (const k of ['metaTitle','ogTitle','breadcrumbTitle']) if (input[k] !== undefined) base[k] = clean(input[k], 200);
  for (const k of ['metaDescription','ogDescription']) if (input[k] !== undefined) base[k] = clean(input[k], 500);
  for (const k of ['focusKeyword','secondaryKeywords']) if (input[k] !== undefined) base[k] = clean(input[k], 300);
  if (input.ogImage !== undefined) base.ogImage = cleanUrl(input.ogImage);
  if (input.canonical !== undefined) base.canonical = cleanUrl(input.canonical);
  if (input.schemaType !== undefined) base.schemaType = clean(input.schemaType, 60) || 'WebPage';
  if (input.robots && typeof input.robots === 'object') {
    for (const k of ['index','follow','noarchive','nosnippet'])
      if (input.robots[k] !== undefined) base.robots[k] = !!input.robots[k];
    if (input.robots.maxSnippet !== undefined)
      base.robots.maxSnippet = clean(input.robots.maxSnippet, 20);
  }
  if (Array.isArray(input.faq))
    base.faq = input.faq.slice(0, 30).map(f => ({ q: clean(f && f.q, 300), a: clean(f && f.a, 2000) }))
      .filter(f => f.q || f.a);
  return base;
}
function featuredFields(body, existing) {
  const cur = existing || {};
  return {
    featuredImage: body.featuredImage !== undefined ? cleanUrl(body.featuredImage) : (cur.featuredImage || ''),
    featuredImageAlt: body.featuredImageAlt !== undefined ? clean(body.featuredImageAlt, 300) : (cur.featuredImageAlt || ''),
    featuredImageTitle: body.featuredImageTitle !== undefined ? clean(body.featuredImageTitle, 200) : (cur.featuredImageTitle || ''),
    featuredImageCaption: body.featuredImageCaption !== undefined ? clean(body.featuredImageCaption, 500) : (cur.featuredImageCaption || ''),
    // Default OFF: featured image is for search/share/cards only, not the page.
    showFeaturedImage: body.showFeaturedImage !== undefined ? body.showFeaturedImage === true
      : cur.showFeaturedImage === true,
  };
}
// IndexNow ping on publish/update (Bing/Yandex etc.; Google discovers via
// sitemap + image sitemap). Fire-and-forget: never blocks or fails a save.
async function pingIndexNow(db, paths) {
  try {
    const key = db.settings && db.settings.indexNowKey;
    if (!key) return;
    const base = String((db.settings && db.settings.siteUrl) || L.SITE).replace(/\/+$/, '');
    const urls = [...new Set((paths || []).filter(Boolean)
      .map(p => /^https?:\/\//i.test(p) ? p : base + (p.startsWith('/') ? p : '/' + p)))];
    for (const u of urls.slice(0, 4)) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      try {
        await fetch('https://api.indexnow.org/indexnow?url=' +
          encodeURIComponent(u) + '&key=' + encodeURIComponent(key),
          { signal: ctrl.signal });
      } catch (e) { /* ignore */ } finally { clearTimeout(timer); }
    }
  } catch (e) { /* ignore */ }
}
function addRedirect(db, from, to, code) {
  if (!from || !to || from === to) return;
  if (!Array.isArray(db.redirects)) db.redirects = [];
  // Flatten chains and avoid loops.
  db.redirects = db.redirects.filter(r => r.from !== from && r.from !== to);
  for (const r of db.redirects) if (r.to === from) r.to = to;
  db.redirects.push({ id: id('redir'), from, to, code: code || 301, createdAt: new Date().toISOString() });
}
function uniqueSlug(list, base, selfId, filterFn) {
  let slug = base, n = 2;
  const taken = s => list.some(x => x.id !== selfId && x.slug === s && (!filterFn || filterFn(x)));
  while (taken(slug)) slug = base + '-' + (n++);
  return slug;
}
const READ_ONLY_MSG = 'Storage quota suspended — read-only mode. Edits will not save until storage is restored.';
function resolveUser(db, session) {
  if (!session) return null;
  let u = db.users.find(x => x.id === session.uid);
  if (!u && db.__fallback && session.uid) {
    // Blob DB unavailable: trust the HMAC-signed session token (ADMIN_SECRET)
    // so an already signed-in admin can open the panel read-only. The
    // fallback DB is in-memory seed data and is never written back.
    u = { id: session.uid, username: session.username || 'admin',
      email: 'ajayghoshseo@gmail.com', displayName: 'Ajay Ghosh',
      role: session.role || 'administrator', salt: '', hash: '', failed: 0, lockUntil: 0 };
    db.users.unshift(u);
  }
  if (!u && session.uid === 'user-admin' && db.admin && db.admin.hash) {
    u = { id:'user-admin', username:'admin', email:'ajayghoshseo@gmail.com',
      displayName:'Ajay Ghosh', role:'administrator', salt:db.admin.salt, hash:db.admin.hash,
      failed:db.admin.failed || 0, lockUntil:db.admin.lockUntil || 0 };
    db.users.unshift(u);
  }
  return u || null;
}
// Fallback login credential from environment (set ADMIN_PASSWORD_HASH +
// ADMIN_PASSWORD_SALT, scrypt like the DB, or ADMIN_PASSWORD). The real
// admin hash lives only inside the Blob DB, so while Blob is suspended a
// fresh password login is possible only if this env credential is set.
function envAdminUser(username, password) {
  const wantUser = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
  if (username !== wantUser) return null;
  const salt = process.env.ADMIN_PASSWORD_SALT || '';
  let hash = process.env.ADMIN_PASSWORD_HASH || '';
  if (hash.includes(':') && !salt) { const i = hash.indexOf(':'); hash = hash.slice(i + 1); }
  const envSalt = salt || (process.env.ADMIN_PASSWORD_HASH || '').split(':')[0];
  let ok = false, configured = false;
  if (hash && envSalt) {
    configured = true;
    const got = hashPassword(String(password || ''), envSalt);
    ok = got.length === hash.length &&
      crypto.timingSafeEqual(Buffer.from(got), Buffer.from(hash));
  } else if (process.env.ADMIN_PASSWORD) {
    configured = true;
    const a = crypto.createHash('sha256').update(String(password || '')).digest();
    const b = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest();
    ok = crypto.timingSafeEqual(a, b);
  }
  if (!configured) return 'unconfigured';
  if (!ok) return null;
  return { id:'user-admin', username:'admin', email:'ajayghoshseo@gmail.com',
    displayName:'Ajay Ghosh', role:'administrator', salt:'', hash:'', failed:0, lockUntil:0 };
}
const PUBLIC_POST = new Set(['submit-audit','submit-doctor','submit-correction',
  'submit-comment','setup','login','logout','me']);

export default async (req, res) => {
  try {
    const url = new URL(req.url, 'https://x');
    const action = url.searchParams.get('action') || '';
    const session = checkSession(req);

    // ---- public GETs ----
    if (req.method === 'GET' && action === 'settings-public') {
      const db = await readDb();
      const s = db.settings;
      return json(res, 200, { ga4: s.ga4 || '', gsc: s.gsc || '',
        appearance: db.appearance,
        menus: Object.fromEntries(Object.entries(db.menus || {}).map(([k, items]) =>
          [k, (items || []).filter(it => it && !/^\/(bn\/)?admin(\/|$)/.test(String(it.url || '')))])),
        settings: { siteUrl: s.siteUrl, email: s.email, phone: s.phone, whatsapp: s.whatsapp,
          language: s.language, postsPerPage: s.postsPerPage, commentsEnabled: s.commentsEnabled,
          timezone: s.timezone, seoGlobal: s.seoGlobal } });
    }
    if (req.method === 'GET' && action === 'doctors') {
      const db = await readDb();
      const approved = db.doctors.filter(d => isDoctorActive(d));
      const uniq = k => [...new Set(approved.map(d => d[k]).filter(Boolean))].sort();
      let list = approved.slice();
      const q = (url.searchParams.get('q') || '').toLowerCase();
      for (const k of ['country', 'district', 'area', 'specialty']) {
        const v = url.searchParams.get(k);
        if (v) list = list.filter(d => d[k] === v);
      }
      if (q) list = list.filter(d => (d.name + ' ' + d.specialty + ' ' + d.chamber).toLowerCase().includes(q));
      list.sort((a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name));
      return json(res, 200, { total: approved.length, doctors: list.map(publicDoctor),
        options: { countries: uniq('country'), districts: uniq('district'), areas: uniq('area'), specialties: uniq('specialty') } });
    }
    if (req.method === 'GET' && action === 'blog-list') {
      const db = await readDb();
      const lang = url.searchParams.get('lang') || 'en';
      const cat = url.searchParams.get('category') || '';
      const tag = url.searchParams.get('tag') || '';
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const perPage = Math.min(50, Math.max(1,
        parseInt(url.searchParams.get('perPage'), 10) || db.settings.postsPerPage || 9));
      const page = Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1);
      const matchTerm = (terms, records, wanted) => {
        if (!wanted) return true;
        const rec = records.find(r => r.id === wanted || r.slug === wanted || r.name === wanted);
        const keys = rec ? [rec.id, rec.slug, rec.name] : [wanted];
        return (terms || []).some(t => keys.includes(t));
      };
      let posts = db.posts.filter(p => isLivePost(p) && (lang === 'all' || p.lang === lang));
      posts = posts.filter(p => matchTerm(p.categories, db.categories, cat) &&
        matchTerm(p.tags, db.tags, tag));
      if (q) posts = posts.filter(p => (p.title + ' ' + p.excerpt + ' ' + (p.body || ''))
        .toLowerCase().includes(q));
      posts.sort((a, b) => new Date(b.publishAt || b.createdAt || 0) -
        new Date(a.publishAt || a.createdAt || 0));
      const total = posts.length;
      const slice = posts.slice((page - 1) * perPage, page * perPage);
      return json(res, 200, { total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)),
        posts: slice.map(p => ({ id: p.id, slug: p.slug, title: p.title, excerpt: p.excerpt,
          lang: p.lang, categories: p.categories || [], tags: p.tags || [],
          featuredImage: p.featuredImage || '', authorId: p.authorId || '',
          authorName: p.authorName || '', date: p.publishAt || p.createdAt || null,
          publishAt: p.publishAt || null, createdAt: p.createdAt || null })) });
    }
    if (req.method === 'GET' && action === 'comments') {
      const db = await readDb();
      const postId = url.searchParams.get('postId') || '';
      const postSlug = url.searchParams.get('postSlug') || '';
      const post = db.posts.find(p => (postId && p.id === postId) || (postSlug && p.slug === postSlug));
      if (!post) return json(res, 200, { comments: [] });
      const comments = db.comments.filter(c => c.postId === post.id && c.status === 'approved')
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(c => ({ id: c.id, postId: c.postId, name: c.name, body: c.body, createdAt: c.createdAt }));
      return json(res, 200, { comments });
    }
    if ((req.method === 'GET' || req.method === 'HEAD') && action === 'media-file') {
      const db = await readDb();
      const rec = db.media.find(x => x.id === url.searchParams.get('id'));
      if (!rec || !rec.path) { res.statusCode = 404; return res.end('Not found'); }
      const r = await get(rec.path, { access: 'private' });
      if (!r || r.statusCode !== 200) { res.statusCode = 404; return res.end('Not found'); }
      res.statusCode = 200;
      res.setHeader('Content-Type', rec.mime || (r.blob && r.blob.contentType) || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Content-Disposition', 'inline; filename="' +
        String(rec.filename || 'image').replace(/["\\\r\n]/g, '') + '"');
      // Explicitly indexable in Google Images/search (no noimageindex).
      res.setHeader('X-Robots-Tag', 'all');
      const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
      res.setHeader('Content-Length', buf.length);
      return res.end(req.method === 'HEAD' ? undefined : buf);
    }
    if ((req.method === 'GET' || req.method === 'HEAD') && action === 'photo') {
      const db = await readDb();
      const viewer = resolveUser(db, session);
      const d = db.doctors.find(x => x.id === url.searchParams.get('id'));
      if (!d || !d.photoPath || (!isDoctorActive(d) && !(viewer && viewer.role !== 'author'))) {
        res.statusCode = 404; return res.end('Not found');
      }
      const r = await get(d.photoPath, { access: 'private' });
      if (!r || r.statusCode !== 200) { res.statusCode = 404; return res.end('Not found'); }
      res.statusCode = 200;
      res.setHeader('Content-Type', r.blob.contentType || 'image/jpeg');
      res.setHeader('Cache-Control', isDoctorActive(d) ? 'public, max-age=86400' : 'no-store');
      const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
      res.setHeader('Content-Length', buf.length);
      return res.end(req.method === 'HEAD' ? undefined : buf);
    }
    if (req.method === 'GET' && action === 'auth-status') {
      const db = await readDb();
      const u = resolveUser(db, session);
      return json(res, 200, { setupNeeded: !db.__fallback && !db.admin && !db.users.length,
        loggedIn: !!u, user: u ? publicUser(u) : null,
        readOnly: !!db.__fallback, storageSuspended: !!db.__fallback });
    }
    if (req.method === 'GET' && action === 'me') {
      const db = await readDb();
      const u = resolveUser(db, session);
      if (!u) return json(res, 401, { error: 'Not logged in.', loggedIn: false });
      return json(res, 200, { ok: true, loggedIn: true, user: publicUser(u), role: u.role, readOnly: !!db.__fallback, storageSuspended: !!db.__fallback });
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    let body;
    try { body = await readBody(req); }
    catch (e) { return json(res, 400, { error: 'Invalid JSON body.' }); }
    if (!body || typeof body !== 'object') body = {};
    const db = await readDb();
    const user = resolveUser(db, session);
    const isAdmin = !!user && user.role === 'administrator';
    const isEditor = !!user && (user.role === 'administrator' || user.role === 'editor');
    const isAuthor = !!user && user.role === 'author';
    const forbid = msg => json(res, 403, { error: msg || 'You do not have permission for this action.' });
    const save = async (act, detail) => { logActivity(db, user, act || action, detail || ''); await writeDb(db); };

    // CSRF: cookie-authenticated admin POSTs must send X-CMS: 1
    // (SameSite=Lax cookie + custom header). Bearer auth and public forms exempt.
    if (!PUBLIC_POST.has(action) && user &&
        (req.headers.cookie || '').includes('admin_session=') &&
        !(req.headers.authorization || '').startsWith('Bearer ') &&
        req.headers['x-cms'] !== '1')
      return json(res, 403, { error: 'Missing X-CMS header (CSRF protection).' });

    // ---- read-only fallback guard: no writes while Blob is suspended ----
    if (db.__fallback && !['login','logout','me','overview'].includes(action))
      return json(res, 503, { error: READ_ONLY_MSG, readOnly: true, storageSuspended: true });

    // ---- public submissions ----
    if (['submit-audit','submit-doctor','submit-correction','submit-comment'].includes(action)) {
      if (body.company_website) return json(res, 200, { ok: true }); // honeypot
      if (rateLimited(req, action, 10)) return json(res, 429, { error: 'Too many submissions. Please use WhatsApp.' });
    }
    if (action === 'submit-audit') {
      const lead = { id: id('lead'), name: clean(body.name, 120), business: clean(body.business, 160),
        website: clean(body.website, 300), country: clean(body.country, 80), phone: clean(body.phone, 40),
        service: clean(body.service, 120), message: clean(body.message, 2000), lang: clean(body.lang, 5),
        status: 'new', createdAt: new Date().toISOString() };
      if (!lead.name || !lead.business || !lead.country || !lead.phone || !lead.service)
        return json(res, 400, { error: 'Please fill name, business, country, phone and service.' });
      db.leads.unshift(lead); await writeDb(db);
      return json(res, 200, { ok: true, id: lead.id });
    }
    if (action === 'submit-correction') {
      const c = { id: id('corr'), name: clean(body.name, 120), contact: clean(body.contact, 160),
        profile: clean(body.profile, 300), type: body.type === 'removal' ? 'removal' : 'correction',
        details: clean(body.details, 2000), status: 'open', createdAt: new Date().toISOString() };
      if (!c.name || !c.contact || !c.profile || !c.details)
        return json(res, 400, { error: 'Please fill all fields.' });
      db.corrections.unshift(c); await writeDb(db);
      return json(res, 200, { ok: true, id: c.id });
    }
    if (action === 'submit-doctor') {
      let urls;
      try {
        urls = {
          website: doctorUrl(body.website, 'website'),
          facebook: doctorUrl(body.facebook, 'Facebook'),
          linkedin: doctorUrl(body.linkedin, 'LinkedIn'),
          youtube: doctorUrl(body.youtube, 'YouTube'),
          instagram: doctorUrl(body.instagram, 'Instagram'),
          x: doctorUrl(body.x, 'X'),
          gbp: doctorUrl(body.gbp, 'Google Business Profile'),
          googleMaps: doctorUrl(body.googleMaps, 'Google Maps'),
        };
      } catch (e) { return json(res, e.status || 400, { error: e.message }); }
      const plan = DOCTOR_PLANS[body.plan] ? body.plan : 'free';
      const d = { id: id('doc'), name: clean(body.name, 140), degree: clean(body.degree, 160),
        specialty: clean(body.specialty, 120), registration: clean(body.registration, 60),
        qualifications: clean(body.qualifications, 1000), chamber: clean(body.chamber, 200),
        address: clean(body.address, 400), country: clean(body.country, 80) || 'Bangladesh',
        district: clean(body.district, 100), area: clean(body.area, 100), days: clean(body.days, 120),
        hours: clean(body.hours, 120), phone: clean(body.phone, 40),
        ...urls,
        whatsapp: clean(body.whatsapp, 40),
        consultationFee: clean(body.consultationFee, 80),
        onlineConsultation: body.onlineConsultation === true ||
          ['yes','true','1','on'].includes(String(body.onlineConsultation || '').toLowerCase()),
        languages: clean(body.languages, 200), bio: clean(body.bio, 3000),
        services: clean(body.services, 3000),
        plan, paymentStatus: plan === 'free' ? 'free' : 'unpaid', payments: [],
        listingStartAt: null, expiresAt: null, approvedAt: null,
        status: 'pending', verified: false, featured: false, photoPath: '',
        createdAt: new Date().toISOString() };
      if (!d.name || !d.degree || !d.specialty || !d.registration || !d.chamber || !d.address ||
          !d.district || !d.area || !d.phone || !body.consent)
        return json(res, 400, { error: 'Please fill all required fields and tick consent.' });
      let base = slugify(d.name + '-' + d.specialty + '-' + d.area), slug = base, n = 2;
      while (db.doctors.some(x => x.slug === slug)) slug = base + '-' + (n++);
      d.slug = slug;
      if (body.photoData) {
        const m = String(body.photoData).match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!m) return json(res, 400, { error: 'Photo must be JPG, PNG or WebP.' });
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length > 2 * 1024 * 1024) return json(res, 400, { error: 'Photo must be under 2MB.' });
        const magic = buf.slice(0, 4).toString('hex');
        const okMagic = magic.startsWith('ffd8') || magic.startsWith('89504e47') ||
          (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP');
        if (!okMagic) return json(res, 400, { error: 'Photo file is not a valid image.' });
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        d.photoPath = 'photos/' + d.id + '.' + ext;
        await put(d.photoPath, buf, { access: 'private', addRandomSuffix: false,
          allowOverwrite: true, contentType: 'image/' + m[1] });
      }
      db.doctors.unshift(d); await writeDb(db);
      return json(res, 200, { ok: true, id: d.id, status: 'pending', plan: d.plan,
        message: 'Thank you! Your profile is saved as Pending. Approval is given within 24 hours after review. For any need, WhatsApp +8801939413702.' });
    }
    if (action === 'submit-comment') {
      if (!db.settings.commentsEnabled)
        return json(res, 403, { error: 'Comments are closed.' });
      const post = db.posts.find(p => p.id === body.postId ||
        (body.postSlug && p.slug === body.postSlug));
      if (!post || !isLivePost(post)) return json(res, 404, { error: 'Post not found.' });
      const c = { id: id('comment'), postId: post.id, postSlug: post.slug, postTitle: post.title,
        name: clean(body.name, 100), email: clean(body.email, 160), body: clean(body.body, 2000),
        status: db.settings.commentModeration ? 'pending' : 'approved',
        createdAt: new Date().toISOString() };
      if (!c.name || !c.body || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email))
        return json(res, 400, { error: 'Please fill name, a valid email and your comment.' });
      db.comments.unshift(c); await writeDb(db);
      return json(res, 200, { ok: true, id: c.id, status: c.status,
        message: c.status === 'pending' ? 'Thank you. Your comment is awaiting moderation.' : 'Comment published.' });
    }

    // ---- auth ----
    if (action === 'setup') {
      if (db.admin || db.users.length)
        return json(res, 409, { error: 'Admin already set up. Please log in.' });
      const pw = String(body.password || '');
      if (pw.length < 8 || pw.length > 128) return json(res, 400, { error: 'Password must be 8–128 characters.' });
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(pw, salt);
      db.admin = { salt, hash, failed: 0, lockUntil: 0 };
      const u = { id:'user-admin', username:'admin', email:'ajayghoshseo@gmail.com',
        displayName:'Ajay Ghosh', role:'administrator', salt, hash, failed:0, lockUntil:0,
        createdAt:new Date().toISOString() };
      db.users = [u];
      logActivity(db, u, 'setup', 'Administrator created');
      await writeDb(db);
      res.setHeader('Set-Cookie', sessionCookie(makeSession(u), 7 * 24 * 3600));
      return json(res, 200, { ok: true, user: publicUser(u) });
    }
    if (action === 'login') {
      const username = clean(body.username || 'admin', 60).toLowerCase();
      if (db.__fallback) {
        if (rateLimited(req, 'login-fallback', 20))
          return json(res, 429, { error: 'Too many failed attempts. Try again later.' });
        const eu = envAdminUser(username, body.password);
        if (eu === 'unconfigured')
          return json(res, 503, { error: READ_ONLY_MSG +
            ' Fresh password login is unavailable until storage is restored; an existing signed-in session can still open the panel read-only.',
            readOnly: true, storageSuspended: true });
        if (!eu) return json(res, 401, { error: 'Wrong username or password.' });
        res.setHeader('Set-Cookie', sessionCookie(makeSession(eu), 7 * 24 * 3600));
        return json(res, 200, { ok: true, user: publicUser(eu), readOnly: true, storageSuspended: true });
      }
      let u = db.users.find(x => x.username.toLowerCase() === username);
      if (!u && username === 'admin' && db.admin) u = resolveUser(db, { uid:'user-admin' });
      if (!u) return json(res, 401, { error: 'Wrong username or password.' });
      if (u.lockUntil && u.lockUntil > Date.now())
        return json(res, 429, { error: 'Too many failed attempts. Try again later.' });
      const pw = String(body.password || '');
      const hash = hashPassword(pw, u.salt);
      const ok = hash.length === u.hash.length &&
        crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(u.hash));
      if (!ok) {
        u.failed = (u.failed || 0) + 1;
        if (u.failed >= 8) { u.lockUntil = Date.now() + 15 * 60 * 1000; u.failed = 0; }
        if (u.id === 'user-admin' && db.admin) { db.admin.failed = u.failed; db.admin.lockUntil = u.lockUntil; }
        await writeDb(db);
        return json(res, 401, { error: 'Wrong username or password.' });
      }
      u.failed = 0; u.lockUntil = 0;
      if (u.id === 'user-admin' && db.admin) { db.admin.failed = 0; db.admin.lockUntil = 0; }
      logActivity(db, u, 'login', '');
      await writeDb(db);
      res.setHeader('Set-Cookie', sessionCookie(makeSession(u), 7 * 24 * 3600));
      return json(res, 200, { ok: true, user: publicUser(u) });
    }
    if (action === 'logout') {
      res.setHeader('Set-Cookie', sessionCookie('', 0));
      return json(res, 200, { ok: true });
    }
    if (action === 'me') {
      if (!user) return json(res, 401, { error: 'Not logged in.', loggedIn: false });
      return json(res, 200, { ok: true, loggedIn: true, user: publicUser(user), role: user.role, readOnly: !!db.__fallback, storageSuspended: !!db.__fallback });
    }

    // ---- authenticated below ----
    if (!user) return json(res, 401, { error: 'Admin login required.' });

    if (action === 'change-password') {
      const cur = String(body.current || body.currentPassword || '');
      const next = String(body.next || body.newPassword || '');
      if (hashPassword(cur, user.salt) !== user.hash)
        return json(res, 401, { error: 'Current password is wrong.' });
      if (next.length < 8 || next.length > 128) return json(res, 400, { error: 'New password must be 8–128 characters.' });
      const salt = crypto.randomBytes(16).toString('hex');
      user.salt = salt; user.hash = hashPassword(next, salt); user.failed = 0; user.lockUntil = 0;
      if (user.id === 'user-admin') db.admin = { salt, hash: user.hash, failed: 0, lockUntil: 0 };
      await save('change-password', user.username);
      res.setHeader('Set-Cookie', sessionCookie(makeSession(user), 7 * 24 * 3600));
      return json(res, 200, { ok: true });
    }
    if (action === 'profile-save') {
      if (body.displayName !== undefined) user.displayName = clean(body.displayName, 120);
      if (body.email !== undefined) {
        const email = clean(body.email, 160);
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
          return json(res, 400, { error: 'Invalid email.' });
        user.email = email;
      }
      await save('profile-save', user.username);
      return json(res, 200, { ok: true, user: publicUser(user) });
    }

    if (action === 'overview') {
      const ownPosts = db.posts.filter(p => p.authorId === user.id);
      const ownMedia = db.media.filter(m => m.uploadedBy === user.id);
      const counts = isAuthor
        ? { pages:0, posts:ownPosts.length,
            postsPublished:ownPosts.filter(p => isLivePost(p)).length,
            doctorsPending:0, doctorsApproved:0, leadsNew:0, media:ownMedia.length,
            commentsPending:0, users:0 }
        : { pages:db.pages.length, posts:db.posts.length,
            postsPublished:db.posts.filter(p => isLivePost(p)).length,
            doctorsPending:db.doctors.filter(d => d.status === 'pending').length,
            doctorsApproved:db.doctors.filter(d => isDoctorActive(d)).length,
            doctorsExpired:db.doctors.filter(d => doctorExpired(d)).length,
            doctorsExpiringSoon:db.doctors.filter(d => doctorComputed(d).expiringSoon).length,
            leadsNew:db.leads.filter(l => l.status === 'new').length,
            media:db.media.length,
            commentsPending:db.comments.filter(c => c.status === 'pending').length,
            users:db.users.length };
      return json(res, 200, {
        user: publicUser(user), counts, readOnly: !!db.__fallback, storageSuspended: !!db.__fallback,
        pages: isAuthor ? [] : db.pages,
        posts: isAuthor ? ownPosts : db.posts,
        categories: db.categories, tags: db.tags,
        services: isAuthor ? [] : db.services.map(s => ({ ...s, seoEn: (s.seo && s.seo.en) || {}, seoBn: (s.seo && s.seo.bn) || {} })),
        industries: isAuthor ? [] : db.industries.map(s => ({ ...s, seoEn: (s.seo && s.seo.en) || {}, seoBn: (s.seo && s.seo.bn) || {} })),
        media: isAuthor ? ownMedia : db.media,
        doctors: isAuthor ? [] : db.doctors.map(d => doctorComputed(d)),
        leads: isAuthor ? [] : db.leads,
        corrections: isAuthor ? [] : db.corrections,
        comments: isAuthor ? [] : db.comments,
        specialties: isAuthor ? [] : db.specialties,
        areas: isAuthor ? [] : db.areas,
        templates: isAuthor ? [] : (db.templates || []),
        menus: db.menus, appearance: db.appearance,
        settings: maskedSettings(db),
        redirects: isAuthor ? [] : db.redirects,
        notFound: isAuthor ? [] : db.notFound,
        users: isAdmin ? db.users.map(publicUser) : [],
        activity: isAuthor ? [] : db.activity.slice(0, 100),
        health: { dbRev: db.rev || 0, counts, storage: 'Vercel Blob', version: 'CMS 2.0' },
      });
    }

    // ---------- pages ----------
    if (action === 'page-save' || action === 'page-delete' || action === 'page-bulk') {
      if (!isEditor) return forbid('Editors and administrators can manage pages.');
    }
    if (action === 'page-save') {
      const title = clean(body.title, 300);
      if (!title) return json(res, 400, { error: 'Title required.' });
      let page = db.pages.find(p => p.id === body.id);
      const lang = body.lang === 'bn' ? 'bn' : (page ? page.lang : 'en');
      let newPath;
      if (page) {
        newPath = body.path !== undefined ? cleanPath(body.path) : page.path;
        // Slug edited but path sent unchanged -> apply slug to last segment.
        if (body.slug && slugify(body.slug) !== page.slug &&
            (body.path === undefined || cleanPath(body.path) === page.path) && page.path) {
          const segs = page.path.split('/');
          segs[segs.length - 1] = slugify(body.slug);
          newPath = segs.join('/');
        }
        if (!page.path && body.path === undefined) newPath = ''; // home stays home
      } else {
        newPath = slugify(body.slug || title); // custom page: path = slug
      }
      const clash = db.pages.find(p => p.id !== (page && page.id) && p.lang === lang && p.path === newPath);
      if (clash) return json(res, 409, { error: 'A ' + lang.toUpperCase() + ' page already exists at /' + newPath + '.' });
      const fields = { lang, path: newPath,
        slug: newPath ? newPath.split('/').pop() : 'home', title,
        h1: cleanH1(body.h1, page && page.h1),
        builder: validateBuilder(body.builder, page && page.builder),
        body: sanitizeHtml(body.body !== undefined ? body.body : (page ? page.body : '')),
        excerpt: clean(body.excerpt, 500),
        ...featuredFields(body, page),
        status: body.status === 'draft' ? 'draft' : 'published',
        template: clean(body.template, 40) || 'default',
        seo: cleanSeo(body.seo, page && page.seo),
        updatedAt: new Date().toISOString() };
      if (page) {
        if (page.path !== newPath) {
          const prefix = lang === 'bn' ? '/bn' : '';
          addRedirect(db, prefix + '/' + page.path, prefix + '/' + newPath, 301);
        }
        Object.assign(page, fields);
      } else {
        page = { id: id('page'), builtin: false, createdAt: new Date().toISOString(), ...fields };
        db.pages.push(page);
      }
      await save('page-save', lang + ' /' + newPath);
      if (page.status === 'published')
        await pingIndexNow(db, [(lang === 'bn' ? '/bn' : '') + (newPath ? '/' + newPath : '') || '/']);
      return json(res, 200, { ok: true, id: page.id, path: page.path, slug: page.slug });
    }
    if (action === 'page-delete') {
      const page = db.pages.find(p => p.id === body.id);
      if (!page) return json(res, 404, { error: 'Page not found.' });
      if (page.builtin) return json(res, 400, { error: 'Built-in pages cannot be deleted. Set it to draft instead.' });
      db.pages = db.pages.filter(p => p.id !== page.id);
      await save('page-delete', page.lang + ' /' + page.path);
      return json(res, 200, { ok: true });
    }
    if (action === 'page-bulk') {
      const ids = Array.isArray(body.ids) ? body.ids : [];
      let affected = 0, skipped = 0;
      for (const pid of ids) {
        const page = db.pages.find(p => p.id === pid);
        if (!page) { skipped++; continue; }
        if (body.op === 'publish') { page.status = 'published'; affected++; }
        else if (body.op === 'draft') { page.status = 'draft'; affected++; }
        else if (body.op === 'delete') {
          if (page.builtin) { skipped++; continue; }
          db.pages = db.pages.filter(p => p.id !== pid); affected++;
        } else return json(res, 400, { error: 'Unknown bulk operation.' });
      }
      await save('page-bulk', body.op + ' x' + affected);
      return json(res, 200, { ok: true, affected, skipped });
    }

    // ---------- posts ----------
    if (action === 'post-save' || action === 'blog-save') {
      const title = clean(body.title, 300);
      if (!title) return json(res, 400, { error: 'Title required.' });
      let post = db.posts.find(p => p.id === body.id);
      if (post && isAuthor && post.authorId !== user.id)
        return forbid('Authors can only edit their own posts.');
      const lang = body.lang === 'bn' ? 'bn' : (post ? post.lang : 'en');
      let status = ['draft','published','scheduled'].includes(body.status) ? body.status : 'draft';
      if (isAuthor) status = 'draft'; // authors cannot publish/schedule
      let publishAt = null;
      if (body.publishAt) {
        const t = new Date(body.publishAt);
        if (isNaN(t)) return json(res, 400, { error: 'Invalid publish date.' });
        publishAt = t.toISOString();
      } else if (post && body.publishAt === undefined) publishAt = post.publishAt || null;
      if (status === 'scheduled' && !publishAt)
        return json(res, 400, { error: 'Scheduled posts need a publish date.' });
      const slug = uniqueSlug(db.posts, slugify(body.slug || title), post && post.id,
        p => p.lang === lang);
      const termList = v => Array.isArray(v) ? v.slice(0, 30).map(x => clean(x, 120)).filter(Boolean) : undefined;
      const fields = { title, slug, lang, status, publishAt,
        h1: cleanH1(body.h1, post && post.h1),
        builder: validateBuilder(body.builder, post && post.builder),
        excerpt: clean(body.excerpt, 500),
        body: sanitizeHtml(body.body !== undefined ? body.body : (post ? post.body : '')),
        categories: termList(body.categories) || (post ? post.categories : []),
        tags: termList(body.tags) || (post ? post.tags : []),
        ...featuredFields(body, post),
        seo: cleanSeo(body.seo, post && post.seo),
        updatedAt: new Date().toISOString() };
      if (post) {
        if (post.slug !== slug) {
          const prefix = lang === 'bn' ? '/bn' : '';
          addRedirect(db, prefix + '/blog/' + post.slug, prefix + '/blog/' + slug, 301);
        }
        Object.assign(post, fields);
        if (isEditor) {
          if (body.authorName !== undefined) post.authorName = clean(body.authorName, 120);
          if (body.authorId && db.users.some(u => u.id === body.authorId)) post.authorId = body.authorId;
        }
      } else {
        post = { id: id('post'), createdAt: new Date().toISOString(),
          authorId: user.id, authorName: user.displayName || user.username, ...fields };
        if (isEditor && body.authorName) post.authorName = clean(body.authorName, 120);
        db.posts.unshift(post);
      }
      await save('post-save', slug + ' (' + status + ')');
      if (post.status === 'published')
        await pingIndexNow(db, [(lang === 'bn' ? '/bn' : '') + '/blog/' + slug]);
      return json(res, 200, { ok: true, id: post.id, slug: post.slug, status: post.status });
    }
    if (action === 'post-delete' || action === 'blog-delete') {
      const post = db.posts.find(p => p.id === body.id);
      if (!post) return json(res, 404, { error: 'Post not found.' });
      if (isAuthor && post.authorId !== user.id)
        return forbid('Authors can only delete their own posts.');
      db.posts = db.posts.filter(p => p.id !== post.id);
      db.comments = db.comments.filter(c => c.postId !== post.id);
      await save('post-delete', post.slug);
      return json(res, 200, { ok: true });
    }
    if (action === 'post-bulk') {
      const ids = Array.isArray(body.ids) ? body.ids : [];
      let affected = 0, skipped = 0;
      for (const pid of ids) {
        const post = db.posts.find(p => p.id === pid);
        if (!post || (isAuthor && post.authorId !== user.id)) { skipped++; continue; }
        if (body.op === 'publish') {
          if (isAuthor) { skipped++; continue; }
          post.status = 'published'; affected++;
        } else if (body.op === 'draft') { post.status = 'draft'; affected++; }
        else if (body.op === 'delete') {
          db.posts = db.posts.filter(p => p.id !== pid);
          db.comments = db.comments.filter(c => c.postId !== pid);
          affected++;
        } else return json(res, 400, { error: 'Unknown bulk operation.' });
      }
      await save('post-bulk', body.op + ' x' + affected);
      return json(res, 200, { ok: true, affected, skipped });
    }

    // ---------- categories / tags ----------
    for (const kind of ['category', 'tag']) {
      const coll = kind === 'category' ? 'categories' : 'tags';
      if (action === kind + '-save') {
        if (!isEditor) return forbid('Editors and administrators can manage ' + coll + '.');
        const name = clean(body.name, 120);
        if (!name) return json(res, 400, { error: 'Name required.' });
        const lang = ['en','bn','all'].includes(body.lang) ? body.lang : 'en';
        let rec = db[coll].find(r => r.id === body.id);
        const slug = uniqueSlug(db[coll], slugify(body.slug || name), rec && rec.id,
          r => r.lang === lang);
        const fields = { name, slug, lang, description: clean(body.description, 500) };
        if (rec) Object.assign(rec, fields);
        else { rec = { id: id(kind === 'category' ? 'cat' : 'tag'), ...fields }; db[coll].push(rec); }
        await save(action, slug);
        if (rec.status === 'published')
          await pingIndexNow(db, ['/' + seg + '/' + slug, '/bn/' + seg + '/' + slug]);
        return json(res, 200, { ok: true, id: rec.id, slug: rec.slug });
      }
      if (action === kind + '-delete') {
        if (!isEditor) return forbid('Editors and administrators can manage ' + coll + '.');
        const rec = db[coll].find(r => r.id === body.id);
        db[coll] = db[coll].filter(r => r.id !== body.id);
        if (rec) for (const p of db.posts)
          p[coll] = (p[coll] || []).filter(t => t !== rec.id && t !== rec.slug && t !== rec.name);
        await save(action, rec ? rec.slug : body.id);
        return json(res, 200, { ok: true });
      }
    }

    // ---------- services / industries ----------
    const cleanModuleLang = (input, existing, withExtra) => {
      const cur = existing || {};
      const src = (input && typeof input === 'object') ? input : {};
      const out = {
        name: src.name !== undefined ? clean(src.name, 200) : (cur.name || ''),
        h1: cleanH1(src.h1, cur.h1),
        body: sanitizeHtml(src.body !== undefined ? src.body : (cur.body || '')),
        builder: validateBuilder(src.builder, cur.builder),
        intro: src.intro !== undefined ? clean(src.intro, 4000) : (cur.intro || ''),
        included: Array.isArray(src.included)
          ? src.included.slice(0, 40).map(x => clean(x, 400)).filter(Boolean)
          : (cur.included || []),
      };
      if (!withExtra) { // preserve any legacy extra keys already stored
        for (const k of ['who','problem','faq']) if (cur[k] !== undefined) out[k] = cur[k];
      }
      if (withExtra) {
        out.who = src.who !== undefined ? clean(src.who, 2000) : (cur.who || '');
        out.problem = src.problem !== undefined ? clean(src.problem, 2000) : (cur.problem || '');
        out.faq = Array.isArray(src.faq)
          ? src.faq.slice(0, 20).map(f => ({ q: clean(f && f.q, 400), a: clean(f && f.a, 3000) }))
              .filter(f => f.q || f.a)
          : (cur.faq || []);
      }
      return out;
    };
    for (const kind of ['service', 'industry']) {
      const coll = kind === 'service' ? 'services' : 'industries';
      const seg = coll; // URL segment matches collection name
      if (action === kind + '-save') {
        if (!isEditor) return forbid('Editors and administrators can manage ' + coll + '.');
        let rec = db[coll].find(r => r.id === body.id);
        const nameEn = clean(body.en && body.en.name, 200) || (rec && rec.en.name) || '';
        if (!nameEn) return json(res, 400, { error: 'English name required.' });
        const slug = uniqueSlug(db[coll], slugify(body.slug || nameEn), rec && rec.id);
        const fields = { slug, ...featuredFields(body, rec),
          order: Number.isFinite(+body.order) ? Math.trunc(+body.order) : (rec ? rec.order : db[coll].length + 1),
          status: body.status === 'draft' ? 'draft' : 'published',
          en: cleanModuleLang(body.en, rec && rec.en, kind === 'service'),
          bn: cleanModuleLang(body.bn, rec && rec.bn, kind === 'service'),
          seo: { en: cleanSeo(body.seoEn || (body.seo && body.seo.en), rec && rec.seo && rec.seo.en),
                 bn: cleanSeo(body.seoBn || (body.seo && body.seo.bn), rec && rec.seo && rec.seo.bn) },
          updatedAt: new Date().toISOString() };
        if (rec) {
          if (rec.slug !== slug) {
            addRedirect(db, '/' + seg + '/' + rec.slug, '/' + seg + '/' + slug, 301);
            addRedirect(db, '/bn/' + seg + '/' + rec.slug, '/bn/' + seg + '/' + slug, 301);
          }
          Object.assign(rec, fields);
        } else {
          rec = { id: id(kind === 'service' ? 'svc' : 'ind'), createdAt: new Date().toISOString(), ...fields };
          db[coll].push(rec);
        }
        db[coll].sort((a, b) => (a.order || 0) - (b.order || 0));
        await save(action, slug);
        return json(res, 200, { ok: true, id: rec.id, slug: rec.slug });
      }
      if (action === kind + '-delete') {
        if (!isEditor) return forbid('Editors and administrators can manage ' + coll + '.');
        const rec = db[coll].find(r => r.id === body.id);
        if (!rec) return json(res, 404, { error: 'Not found.' });
        db[coll] = db[coll].filter(r => r.id !== rec.id);
        await save(action, rec.slug);
        return json(res, 200, { ok: true });
      }
    }

    // ---------- builder templates (editor+) ----------
    if (action === 'template-save') {
      if (!isEditor) return forbid('Editors and administrators can manage builder templates.');
      if (!Array.isArray(db.templates)) db.templates = [];
      const name = clean(body.name, 120);
      if (!name) return json(res, 400, { error: 'Template name required.' });
      let tpl = body.id ? db.templates.find(x => x.id === body.id) : null;
      if (!tpl) tpl = db.templates.find(x => x.name.toLowerCase() === name.toLowerCase());
      const fields = { name,
        html: sanitizeHtml(body.html !== undefined ? body.html : (tpl ? tpl.html : '')),
        builder: validateBuilder(body.builder, tpl && tpl.builder),
        updatedAt: new Date().toISOString(), updatedBy: user.username };
      if (tpl) Object.assign(tpl, fields);
      else {
        tpl = { id: id('tpl'), createdAt: new Date().toISOString(), createdBy: user.username, ...fields };
        db.templates.unshift(tpl);
      }
      await save('template-save', name);
      return json(res, 200, { ok: true, template: tpl, templates: db.templates });
    }
    if (action === 'template-delete') {
      if (!isEditor) return forbid('Editors and administrators can manage builder templates.');
      if (!Array.isArray(db.templates)) db.templates = [];
      const tpl = db.templates.find(x => x.id === body.id);
      if (!tpl) return json(res, 404, { error: 'Template not found.' });
      db.templates = db.templates.filter(x => x.id !== tpl.id);
      await save('template-delete', tpl.name);
      return json(res, 200, { ok: true, templates: db.templates });
    }

    // ---------- media ----------
    if (action === 'media-upload') {
      const m = String(body.dataUrl || '')
        .match(/^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return json(res, 400, { error: 'Image must be JPG, PNG, WebP or GIF.' });
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 4 * 1024 * 1024) return json(res, 400, { error: 'Image must be under 4MB.' });
      const hex = buf.slice(0, 8).toString('hex');
      const magicOk = {
        jpeg: hex.startsWith('ffd8'),
        png: hex.startsWith('89504e47'),
        webp: buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP',
        gif: buf.slice(0, 6).toString().startsWith('GIF8'),
      }[m[1]];
      if (!magicOk) return json(res, 400, { error: 'File is not a valid ' + m[1].toUpperCase() + ' image.' });
      const rec = { id: id('media'),
        filename: clean(body.filename, 200) || ('image.' + (m[1] === 'jpeg' ? 'jpg' : m[1])),
        alt: clean(body.alt, 300), title: clean(body.title, 200), caption: clean(body.caption, 500),
        mime: 'image/' + m[1], size: buf.length, uploadedBy: user.id,
        createdAt: new Date().toISOString() };
      rec.path = 'media/' + rec.id + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
      rec.url = '/media/' + rec.id + '/' + encodeURIComponent(rec.filename);
      await put(rec.path, buf, { access: 'private', addRandomSuffix: false,
        allowOverwrite: true, contentType: rec.mime });
      db.media.unshift(rec);
      await save('media-upload', rec.filename);
      return json(res, 200, { ok: true, id: rec.id, url: rec.url, media: rec });
    }
    if (action === 'media-update' || action === 'media-delete') {
      const rec = db.media.find(x => x.id === body.id);
      if (!rec) return json(res, 404, { error: 'Media not found.' });
      if (isAuthor && rec.uploadedBy !== user.id)
        return forbid('Authors can only manage their own media.');
      if (action === 'media-update') {
        for (const k of ['alt','title','caption','filename'])
          if (body[k] !== undefined) rec[k] = clean(body[k], 500);
        await save(action, rec.filename);
        return json(res, 200, { ok: true, media: rec });
      }
      try { await del(rec.path); } catch (e) {}
      db.media = db.media.filter(x => x.id !== rec.id);
      await save(action, rec.filename);
      return json(res, 200, { ok: true });
    }

    // ---------- comments (moderation) ----------
    if (action === 'comment-update' || action === 'comment-delete' || action === 'comment-bulk') {
      if (!isEditor) return forbid('Editors and administrators can moderate comments.');
      if (action === 'comment-update') {
        const c = db.comments.find(x => x.id === body.id);
        if (!c) return json(res, 404, { error: 'Comment not found.' });
        if (!['approved','pending','spam'].includes(body.status))
          return json(res, 400, { error: 'Bad status.' });
        c.status = body.status;
        await save(action, c.id + ' -> ' + body.status);
        return json(res, 200, { ok: true });
      }
      if (action === 'comment-delete') {
        db.comments = db.comments.filter(x => x.id !== body.id);
        await save(action, body.id);
        return json(res, 200, { ok: true });
      }
      const ids = Array.isArray(body.ids) ? body.ids : [];
      let affected = 0;
      for (const cid of ids) {
        const c = db.comments.find(x => x.id === cid);
        if (!c) continue;
        if (body.op === 'delete') { db.comments = db.comments.filter(x => x.id !== cid); affected++; }
        else if (['approved','pending','spam'].includes(body.op)) { c.status = body.op; affected++; }
        else return json(res, 400, { error: 'Unknown bulk operation.' });
      }
      await save(action, body.op + ' x' + affected);
      return json(res, 200, { ok: true, affected });
    }

    // ---------- menus ----------
    if (action === 'menu-save') {
      if (!isEditor) return forbid('Editors and administrators can manage menus.');
      const which = body.which === 'footer' ? 'footer' : 'header';
      if (!Array.isArray(body.items)) return json(res, 400, { error: 'Items array required.' });
      db.menus[which] = body.items.slice(0, 100).map((it, i) => ({
        id: clean(it && it.id, 80) || id('menu'),
        labelEn: clean(it && it.labelEn, 120), labelBn: clean(it && it.labelBn, 120),
        url: cleanUrl(it && it.url) || '/',
        order: Number.isFinite(+(it && it.order)) ? Math.trunc(+it.order) : i + 1,
        parentId: clean(it && (it.parentId || it.parent), 80),
      })).filter(it => (it.labelEn || it.labelBn) &&
        !/^\/(bn\/)?admin(\/|$)/.test(it.url) &&
        !/^(admin|admin panel|admin login)$/i.test(it.labelEn));
      await save(action, which);
      return json(res, 200, { ok: true, menus: db.menus });
    }

    // ---------- doctors / specialties / areas / leads / corrections ----------
    // Only the Administrator (Ajay) approves/manages doctor listings & plans.
    const doctorAdminOnly = ['doctor-status','doctor-flags','doctor-update','doctor-delete',
      'doctor-plan'];
    if (doctorAdminOnly.includes(action) && !isAdmin)
      return forbid('Only the administrator can approve or manage doctor listings.');
    const editorOnly = ['specialty-save','specialty-delete','area-save','area-delete',
      'lead-update','lead-delete','correction-update','correction-delete','leads-export'];
    if (editorOnly.includes(action) && !isEditor)
      return forbid('Editors and administrators can manage this section.');
    const doc = db.doctors.find(d => d.id === body.id);
    if (action === 'doctor-status') {
      if (!doc) return json(res, 404, { error: 'Doctor not found.' });
      if (!['pending', 'approved', 'rejected'].includes(body.status))
        return json(res, 400, { error: 'Bad status.' });
      doc.status = body.status;
      if (body.status === 'approved') {
        const nowIso = new Date().toISOString();
        if (!doc.approvedAt) doc.approvedAt = nowIso;
        if (!doc.listingStartAt || doctorExpired(doc)) doc.listingStartAt = nowIso;
        if (doc.plan === 'lifetime' && doc.paymentStatus === 'paid') doc.expiresAt = null;
        else if (!doc.expiresAt || doctorExpired(doc) ||
                 (doc.plan === 'yearly' && doc.paymentStatus === 'paid' &&
                  new Date(doc.expiresAt).getTime() < Date.now() + 300 * 86400000))
          doc.expiresAt = (doc.plan === 'yearly' && doc.paymentStatus === 'paid')
            ? addYears(doc.listingStartAt, 1) : addDays(doc.listingStartAt, 30);
      }
      doc.updatedAt = new Date().toISOString();
      await save(action, doc.slug + ' -> ' + body.status);
      return json(res, 200, { ok: true, doctor: doctorComputed(doc) });
    }
    if (action === 'doctor-plan') {
      if (!doc) return json(res, 404, { error: 'Doctor not found.' });
      const op = clean(body.op, 40);
      const nowIso = new Date().toISOString();
      if (!Array.isArray(doc.payments)) doc.payments = [];
      if (op === 'set-plan') {
        if (!DOCTOR_PLANS[body.plan]) return json(res, 400, { error: 'Bad plan.' });
        doc.plan = body.plan;
        if (doc.plan === 'free') doc.paymentStatus = 'free';
        else if (doc.paymentStatus === 'free') doc.paymentStatus = 'unpaid';
        if (doc.plan === 'lifetime' && doc.paymentStatus === 'paid') doc.expiresAt = null;
      } else if (op === 'mark-paid' || op === 'renew-yearly' || op === 'lifetime') {
        const plan = op === 'lifetime' ? 'lifetime' : op === 'renew-yearly' ? 'yearly'
          : (DOCTOR_PLANS[body.plan] && body.plan !== 'free' ? body.plan : doc.plan);
        if (!DOCTOR_PLANS[plan] || plan === 'free')
          return json(res, 400, { error: 'Choose yearly or lifetime plan for payment.' });
        doc.plan = plan; doc.paymentStatus = 'paid';
        const amount = Number(body.amount) > 0 ? Number(body.amount) : DOCTOR_PLANS[plan].price;
        const paidAt = body.paidAt && !isNaN(Date.parse(body.paidAt))
          ? new Date(body.paidAt).toISOString() : nowIso;
        doc.payments.unshift({ id: id('pay'), plan, amount, currency: 'BDT',
          method: clean(body.method, 120), note: clean(body.note, 300), paidAt,
          recordedBy: user.username, createdAt: nowIso });
        if (!doc.listingStartAt) doc.listingStartAt = paidAt;
        if (plan === 'lifetime') doc.expiresAt = null;
        else {
          const base = doc.expiresAt && new Date(doc.expiresAt).getTime() > Date.now()
            ? doc.expiresAt : paidAt;
          doc.expiresAt = addYears(base, 1);
        }
        if (doc.status === 'approved' && !doc.approvedAt) doc.approvedAt = nowIso;
      } else if (op === 'extend') {
        const days = Math.trunc(Number(body.days) || 0);
        if (!days || days < -3650 || days > 3650)
          return json(res, 400, { error: 'Extend days must be between -3650 and 3650 (not 0).' });
        const base = doc.expiresAt || nowIso;
        doc.expiresAt = addDays(base, days);
        if (doc.plan === 'lifetime') { doc.plan = 'yearly'; }
      } else if (op === 'set-expiry') {
        if (body.expiresAt === null || body.expiresAt === '') doc.expiresAt = null;
        else if (!isNaN(Date.parse(body.expiresAt)))
          doc.expiresAt = new Date(body.expiresAt).toISOString();
        else return json(res, 400, { error: 'Bad expiry date.' });
      } else if (op === 'mark-unpaid') {
        doc.paymentStatus = doc.plan === 'free' ? 'free' : 'unpaid';
      } else return json(res, 400, { error: 'Unknown doctor plan operation.' });
      doc.updatedAt = nowIso;
      await save(action, doc.slug + ' ' + op + ' ' + doc.plan);
      return json(res, 200, { ok: true, doctor: doctorComputed(doc) });
    }
    if (action === 'doctor-flags') {
      if (!doc) return json(res, 404, { error: 'Doctor not found.' });
      if (body.verified && !body.manualCheck)
        return json(res, 400, { error: 'Verified requires confirming you manually checked the registration number.' });
      doc.verified = !!body.verified; doc.featured = !!body.featured;
      await save(action, doc.slug); return json(res, 200, { ok: true });
    }
    if (action === 'doctor-update') {
      if (!doc) return json(res, 404, { error: 'Doctor not found.' });
      for (const k of ['name','degree','specialty','registration','qualifications','chamber','address',
        'country','district','area','days','hours','phone','whatsapp','consultationFee',
        'languages','bio','services'])
        if (body[k] !== undefined) doc[k] = clean(body[k], k === 'bio' || k === 'services' ? 3000 : 1000);
      try {
        for (const k of ['website','facebook','linkedin','youtube','instagram','x','gbp','googleMaps'])
          if (body[k] !== undefined) doc[k] = doctorUrl(body[k], k);
      } catch (e) { return json(res, e.status || 400, { error: e.message }); }
      if (body.onlineConsultation !== undefined)
        doc.onlineConsultation = body.onlineConsultation === true ||
          ['yes','true','1','on'].includes(String(body.onlineConsultation).toLowerCase());
      if (body.plan !== undefined && DOCTOR_PLANS[body.plan]) doc.plan = body.plan;
      doc.updatedAt = new Date().toISOString();
      await save(action, doc.slug); return json(res, 200, { ok: true, doctor: doctorComputed(doc) });
    }
    if (action === 'doctor-delete') {
      if (!doc) return json(res, 404, { error: 'Doctor not found.' });
      if (doc.photoPath) { try { await del(doc.photoPath); } catch (e) {} }
      db.doctors = db.doctors.filter(d => d.id !== doc.id);
      await save(action, doc.slug); return json(res, 200, { ok: true });
    }
    if (action === 'specialty-save') {
      const name = clean(body.name, 120);
      if (!name) return json(res, 400, { error: 'Name required.' });
      const ex = db.specialties.find(s => s.id === body.id);
      if (ex) ex.name = name; else db.specialties.push({ id: id('spec'), name });
      await save(action, name); return json(res, 200, { ok: true });
    }
    if (action === 'specialty-delete') {
      db.specialties = db.specialties.filter(s => s.id !== body.id);
      await save(action, body.id); return json(res, 200, { ok: true });
    }
    if (action === 'area-save') {
      const a = { country: clean(body.country, 80), district: clean(body.district, 100), area: clean(body.area, 100) };
      if (!a.country || !a.district || !a.area) return json(res, 400, { error: 'Country, district and area required.' });
      const ex = db.areas.find(s => s.id === body.id);
      if (ex) Object.assign(ex, a); else db.areas.push({ id: id('area'), ...a });
      await save(action, a.area); return json(res, 200, { ok: true });
    }
    if (action === 'area-delete') {
      db.areas = db.areas.filter(s => s.id !== body.id);
      await save(action, body.id); return json(res, 200, { ok: true });
    }
    if (action === 'lead-update' || action === 'lead-delete') {
      if (action === 'lead-delete') db.leads = db.leads.filter(x => x.id !== body.id);
      else { const x = db.leads.find(x => x.id === body.id); if (x) x.status = clean(body.status, 30); }
      await save(action, body.id); return json(res, 200, { ok: true });
    }
    if (action === 'correction-update' || action === 'correction-delete') {
      if (action === 'correction-delete') db.corrections = db.corrections.filter(x => x.id !== body.id);
      else { const x = db.corrections.find(x => x.id === body.id); if (x) x.status = clean(body.status, 30); }
      await save(action, body.id); return json(res, 200, { ok: true });
    }
    if (action === 'leads-export') {
      const escCsv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const cols = ['id','createdAt','status','name','business','website','country','phone','service','lang','message'];
      const csv = [cols.join(',')].concat(db.leads.map(l => cols.map(c => escCsv(l[c])).join(','))).join('\n');
      return json(res, 200, { ok: true, filename: 'leads.csv', csv });
    }

    // ---------- appearance / settings (administrator) ----------
    if (action === 'appearance-save') {
      if (!isAdmin) return forbid('Only administrators can change appearance.');
      const src = (body.appearance && typeof body.appearance === 'object') ? body.appearance : body;
      const a = db.appearance;
      for (const k of ['siteTitleEn','siteTitleBn','taglineEn','taglineBn','ctaTextEn','ctaTextBn',
        'footerTextEn','footerTextBn','whatsapp'])
        if (src[k] !== undefined) a[k] = clean(src[k], 500);
      if (src.logoUrl !== undefined) a.logoUrl = cleanUrl(src.logoUrl) || a.logoUrl;
      if (src.ctaLink !== undefined) a.ctaLink = cleanUrl(src.ctaLink) || a.ctaLink;
      if (src.whatsappFloat !== undefined) a.whatsappFloat = !!src.whatsappFloat;
      if (src.colors && typeof src.colors === 'object')
        for (const k of ['navy','blue','gold'])
          if (/^#[0-9a-fA-F]{3,8}$/.test(src.colors[k] || '')) a.colors[k] = src.colors[k];
      if (src.social && typeof src.social === 'object')
        for (const k of ['facebook','linkedin','instagram','youtube','x'])
          if (src.social[k] !== undefined) a.social[k] = cleanUrl(src.social[k]);
      if (src.customCss !== undefined)
        a.customCss = String(src.customCss).slice(0, 20000)
          .replace(/<\/style/gi, '').replace(/expression\s*\(/gi, '').replace(/javascript:/gi, '');
      await save(action, '');
      return json(res, 200, { ok: true, appearance: a });
    }
    const applySettings = src => {
      const s = db.settings;
      for (const k of ['ga4','gsc','email','phone','whatsapp','timezone','language','robotsTxt','indexNowKey'])
        if (src[k] !== undefined) s[k] = k === 'robotsTxt' ? String(src[k]).slice(0, 5000) : clean(src[k], 300);
      if (src.siteUrl !== undefined) s.siteUrl = clean(src.siteUrl, 200) || L.SITE;
      if (src.postsPerPage !== undefined)
        s.postsPerPage = Math.min(100, Math.max(1, parseInt(src.postsPerPage, 10) || 9));
      for (const k of ['commentsEnabled','commentModeration'])
        if (src[k] !== undefined) s[k] = !!src[k];
      if (src.smtp && typeof src.smtp === 'object') {
        for (const k of ['host','port','user','from'])
          if (src.smtp[k] !== undefined) s.smtp[k] = clean(src.smtp[k], 200);
        if (src.smtp.secure !== undefined) s.smtp.secure = !!src.smtp.secure;
        if (src.smtp.pass) s.smtp.pass = String(src.smtp.pass).slice(0, 300); // blank keeps existing
      }
      if (src.seoGlobal && typeof src.seoGlobal === 'object') {
        const g = src.seoGlobal, t = s.seoGlobal;
        if (g.titleSeparator !== undefined) t.titleSeparator = clean(g.titleSeparator, 5) || '|';
        if (g.breadcrumbs !== undefined) t.breadcrumbs = !!g.breadcrumbs;
        const lb = g.localBusiness || g.localSeo;
        if (lb && typeof lb === 'object') {
          const map = { name: lb.name || lb.businessName, type: lb.type || lb.businessType, phone: lb.phone, address: lb.address };
          for (const k of ['name','type','phone','address'])
            if (map[k] !== undefined) t.localBusiness[k] = clean(map[k], 300);
        }
        if (g.indexNowKey !== undefined) s.indexNowKey = clean(g.indexNowKey, 200);
        if (g.sitemap && typeof g.sitemap === 'object')
          for (const k of ['pages','posts','services','industries','doctors'])
            if (g.sitemap[k] !== undefined) t.sitemap[k] = !!g.sitemap[k];
      }
    };
    if (action === 'settings-save') {
      if (!isAdmin) return forbid('Only administrators can change settings.');
      const _src = (body.settings && typeof body.settings === 'object') ? body.settings : body;
const _flat = Object.assign({}, _src, _src.general || {}, _src.reading || {}, _src.discussion || {});
      if (_flat.adminEmail && !_flat.email) _flat.email = _flat.adminEmail;
      if (_flat.moderation !== undefined && _flat.commentModeration === undefined) _flat.commentModeration = _flat.moderation;
      applySettings(_flat);
      await save(action, '');
      return json(res, 200, { ok: true, settings: maskedSettings(db) });
    }
    if (action === 'robots-save') {
      if (!isAdmin) return forbid('Only administrators can change settings.');
      db.settings.robotsTxt = String(body.robotsTxt || '').slice(0, 5000);
      await save(action, '');
      return json(res, 200, { ok: true });
    }

    // ---------- redirects / 404 log (administrator) ----------
    if (action === 'redirect-save' || action === 'redirect-delete' ||
        action === 'notfound-clear' || action === 'notfound-redirect') {
      if (!isAdmin) return forbid('Only administrators can manage redirects and tools.');
    }
    if (action === 'redirect-save') {
      const from = clean(body.from, 500), to = cleanUrl(body.to);
      const code = [301,302,307,308].includes(+body.code) ? +body.code : 301;
      if (!from.startsWith('/') || !to) return json(res, 400, { error: 'From must start with / and To must be a valid path or URL.' });
      if (from === to) return json(res, 400, { error: 'From and To are the same.' });
      let rec = db.redirects.find(r => r.id === body.id);
      db.redirects = db.redirects.filter(r => r === rec || r.from !== from);
      if (rec) Object.assign(rec, { from, to, code });
      else { rec = { id: id('redir'), from, to, code, createdAt: new Date().toISOString() }; db.redirects.push(rec); }
      await save(action, from + ' -> ' + to);
      return json(res, 200, { ok: true, id: rec.id, redirects: db.redirects });
    }
    if (action === 'redirect-delete') {
      db.redirects = db.redirects.filter(r => r.id !== body.id && r.from !== body.from);
      await save(action, body.id || body.from || '');
      return json(res, 200, { ok: true, redirects: db.redirects });
    }
    if (action === 'notfound-clear') {
      db.notFound = [];
      await save(action, '');
      return json(res, 200, { ok: true });
    }
    if (action === 'notfound-redirect') {
      const path = clean(body.path, 500), to = cleanUrl(body.to);
      if (!path.startsWith('/') || !to) return json(res, 400, { error: 'Path must start with / and To must be valid.' });
      addRedirect(db, path, to, 301);
      db.notFound = db.notFound.filter(n => n.path !== path);
      await save(action, path + ' -> ' + to);
      return json(res, 200, { ok: true, redirects: db.redirects, notFound: db.notFound });
    }

    // ---------- users (administrator) ----------
    if (action === 'user-save') {
      if (!isAdmin) return forbid('Only administrators can manage users.');
      const username = clean(body.username, 40).toLowerCase();
      if (!/^[a-z0-9._-]{3,40}$/.test(username))
        return json(res, 400, { error: 'Username must be 3–40 characters: letters, numbers, dot, dash, underscore.' });
      const role = ['administrator','editor','author'].includes(body.role) ? body.role : 'author';
      let rec = db.users.find(u => u.id === body.id);
      if (db.users.some(u => u.username.toLowerCase() === username && (!rec || u.id !== rec.id)))
        return json(res, 409, { error: 'That username is already taken.' });
      const email = clean(body.email, 160);
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
        return json(res, 400, { error: 'Invalid email.' });
      if (rec && rec.id === 'user-admin' && role !== 'administrator')
        return json(res, 400, { error: 'The main administrator cannot be demoted.' });
      if (rec && rec.role === 'administrator' && role !== 'administrator' &&
          db.users.filter(u => u.role === 'administrator').length <= 1)
        return json(res, 400, { error: 'Cannot demote the last administrator.' });
      if (!rec) {
        const pw = String(body.password || '');
        if (pw.length < 8 || pw.length > 128)
          return json(res, 400, { error: 'New users need a password of 8–128 characters.' });
        const salt = crypto.randomBytes(16).toString('hex');
        rec = { id: id('user'), username, email, displayName: clean(body.displayName, 120) || username,
          role, salt, hash: hashPassword(pw, salt), failed: 0, lockUntil: 0,
          createdAt: new Date().toISOString() };
        db.users.push(rec);
      } else {
        rec.username = username; rec.email = email; rec.role = role;
        if (body.displayName !== undefined) rec.displayName = clean(body.displayName, 120);
        if (body.password) {
          const pw = String(body.password);
          if (pw.length < 8 || pw.length > 128)
            return json(res, 400, { error: 'Password must be 8–128 characters.' });
          rec.salt = crypto.randomBytes(16).toString('hex');
          rec.hash = hashPassword(pw, rec.salt); rec.failed = 0; rec.lockUntil = 0;
        }
      }
      if (rec.id === 'user-admin')
        db.admin = { salt: rec.salt, hash: rec.hash, failed: rec.failed || 0, lockUntil: rec.lockUntil || 0 };
      await save(action, username + ' (' + role + ')');
      return json(res, 200, { ok: true, user: publicUser(rec) });
    }
    if (action === 'user-delete') {
      if (!isAdmin) return forbid('Only administrators can manage users.');
      const rec = db.users.find(u => u.id === body.id);
      if (!rec) return json(res, 404, { error: 'User not found.' });
      if (rec.id === user.id) return json(res, 400, { error: 'You cannot delete your own account.' });
      if (rec.id === 'user-admin') return json(res, 400, { error: 'The main administrator cannot be deleted.' });
      if (rec.role === 'administrator' &&
          db.users.filter(u => u.role === 'administrator').length <= 1)
        return json(res, 400, { error: 'Cannot delete the last administrator.' });
      db.users = db.users.filter(u => u.id !== rec.id);
      await save(action, rec.username);
      return json(res, 200, { ok: true });
    }

    // ---------- SEO bulk / export / import ----------
    const applySeoItem = item => {
      if (!item || typeof item !== 'object') return false;
      const coll = { page:'pages', post:'posts', service:'services', industry:'industries' }[item.type];
      if (!coll) return false;
      const rec = db[coll].find(r => r.id === item.id);
      if (!rec) return false;
      if (isAuthor && !(item.type === 'post' && rec.authorId === user.id)) return false;
      if (item.type === 'service' || item.type === 'industry') {
        const lang = item.lang === 'bn' ? 'bn' : 'en';
        if (!rec.seo) rec.seo = {};
        rec.seo[lang] = cleanSeo(item.seo, rec.seo[lang]);
      } else rec.seo = cleanSeo(item.seo, rec.seo);
      return true;
    };
    if (action === 'seo-bulk-save') {
      if (!isEditor && !isAuthor) return forbid('No permission.');
      const items = Array.isArray(body.items) ? body.items.slice(0, 500) : [];
      let affected = 0;
      for (const item of items) if (applySeoItem(item)) affected++;
      await save(action, affected + ' items');
      return json(res, 200, { ok: true, affected });
    }
    if (action === 'seo-export') {
      if (!isEditor) return forbid('Editors and administrators can export SEO data.');
      return json(res, 200, { ok: true, exportedAt: new Date().toISOString(),
        settings: maskedSettings(db),
        pages: db.pages.map(p => ({ type:'page', id:p.id, lang:p.lang, path:p.path, seo:p.seo })),
        posts: db.posts.map(p => ({ type:'post', id:p.id, lang:p.lang, slug:p.slug, seo:p.seo })),
        services: db.services.map(s => ({ type:'service', id:s.id, slug:s.slug, seo:s.seo })),
        industries: db.industries.map(s => ({ type:'industry', id:s.id, slug:s.slug, seo:s.seo })) });
    }
    if (action === 'seo-import') {
      if (!isAdmin) return forbid('Only administrators can import SEO data.');
      const data = (body.data && typeof body.data === 'object') ? body.data : body;
      let affected = 0;
      const items = [].concat(data.items || [], data.pages || [], data.posts || []);
      for (const item of items) if (applySeoItem(item)) affected++;
      for (const kind of ['services','industries'])
        for (const item of (data[kind] || [])) {
          if (item.seo && (item.seo.en || item.seo.bn)) {
            for (const lang of ['en','bn'])
              if (item.seo[lang] && applySeoItem({ type: kind.slice(0, -1) === 'service' ? 'service' : 'industry',
                id: item.id, lang, seo: item.seo[lang] })) affected++;
          } else if (applySeoItem(item)) affected++;
        }
      if (data.settings && typeof data.settings === 'object') applySettings(data.settings);
      await save(action, affected + ' items');
      return json(res, 200, { ok: true, affected });
    }

    // ---------- backup / tools (administrator) ----------
    if (action === 'backup-export') {
      if (!isAdmin) return forbid('Only administrators can export backups.');
      const out = clone(db);
      delete out.rev;
      out.admin = db.admin ? { configured: true } : null; // salt/hash stripped
      out.users = (out.users || []).map(u => { const c = { ...u }; delete c.salt; delete c.hash; return c; });
      if (out.settings && out.settings.smtp) out.settings.smtp.pass = '';
      return json(res, 200, { ok: true, exportedAt: new Date().toISOString(),
        note: 'User password hashes and the SMTP password are removed from this export. ' +
          'Importing it keeps the current administrator login.',
        db: out });
    }
    if (action === 'backup-import') {
      if (!isAdmin) return forbid('Only administrators can import backups.');
      if (body.confirm !== true)
        return json(res, 400, { error: 'Import replaces site data. Send confirm:true to proceed.' });
      const imported = (body.db && typeof body.db === 'object') ? clone(body.db) : null;
      if (!imported || !Array.isArray(imported.posts) || !imported.settings ||
          typeof imported.settings !== 'object')
        return json(res, 400, { error: 'Invalid backup: expected an exported db object with posts and settings.' });
      const curAdmin = db.admin, curUsers = db.users, curRev = db.__rev;
      const curSmtpPass = db.settings.smtp && db.settings.smtp.pass;
      ensureCms(imported);
      // Preserve current authentication if the import lacks usable hashes.
      const importedHasAuth = imported.admin && imported.admin.salt && imported.admin.hash &&
        imported.users.some(u => u.id === 'user-admin' && u.salt && u.hash);
      if (!importedHasAuth) {
        imported.admin = curAdmin;
        imported.users = curUsers;
      }
      if (curSmtpPass && imported.settings.smtp && !imported.settings.smtp.pass)
        imported.settings.smtp.pass = curSmtpPass;
      Object.defineProperty(imported, '__rev', { value: curRev, enumerable: false, writable: true });
      logActivity(imported, user, 'backup-import', 'pages=' + imported.pages.length +
        ' posts=' + imported.posts.length);
      await writeDb(imported);
      return json(res, 200, { ok: true, counts: { pages: imported.pages.length,
        posts: imported.posts.length, services: imported.services.length,
        industries: imported.industries.length, doctors: imported.doctors.length,
        leads: imported.leads.length } });
    }
    if (action === 'indexnow-submit') {
      if (!isAdmin) return forbid('Only administrators can use tools.');
      const key = db.settings.indexNowKey;
      if (!key) return json(res, 200, { ok: false, error: 'Set IndexNow key in SEO settings first' });
      const target = cleanUrl(body.url);
      if (!target || !/^https?:\/\//i.test(target))
        return json(res, 400, { error: 'A full https URL is required.' });
      try {
        const r = await fetch('https://api.indexnow.org/indexnow?url=' +
          encodeURIComponent(target) + '&key=' + encodeURIComponent(key));
        await save(action, target);
        return json(res, 200, { ok: r.status >= 200 && r.status < 300, status: r.status });
      } catch (e) {
        return json(res, 200, { ok: false, error: 'IndexNow request failed: ' + e.message });
      }
    }

    return json(res, 400, { error: 'Unknown action.' });
  } catch (e) {
    console.error(e);
    if (/DB conflict/.test(e.message || ''))
      return json(res, 409, { error: 'Data changed since you loaded it. Please refresh and retry.' });
    if (e.status === 400) return json(res, 400, { error: e.message });
    return json(res, 500, { error: 'Server error. Please try again or use WhatsApp.' });
  }
};
