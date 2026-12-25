import crypto from 'node:crypto';
import { put, get, del } from './blob-shim.js';
let SEED = { pages: [], services: [], industries: [] };
import seedEn from './_seed-pages-en.json';
import seedBn from './_seed-pages-bn.json';
import seedMod from './_seed-modules.json';
SEED = { pages: [...(seedEn.pages||[]), ...(seedBn.pages||[])], services: seedMod.services||[], industries: seedMod.industries||[] };

const DB_PATH = 'data/db.json';
const SITE = 'https://seo-service-by-ajay.vercel.app';
const clone = o => JSON.parse(JSON.stringify(o));

const SEED_POSTS = [
 { id:'post-seed-1', slug:'why-your-business-is-invisible-on-google', status:'draft', lang:'en',
   title:'Why Your Business Is Invisible on Google (And How to Fix It)',
   excerpt:'Most invisible businesses share the same few fixable problems: an incomplete Google profile, pages that target no keyword, and technical issues blocking indexation.',
   body:'<p>Most businesses that cannot be found on Google are not being punished. They are simply unclear: Google does not know exactly what they do, where they do it, or why it should trust them.</p><h2>Check your Google Business Profile first</h2><p>Wrong or missing categories, no services listed, old photos and incorrect hours make both Google and customers unsure. Complete every field accurately.</p><h2>Give every important page one clear job</h2><p>Each service page should target one search intent, answer the customer question directly at the top, and link to related pages.</p><h2>Make sure Google can index you</h2><p>Check Search Console for coverage errors, keep your sitemap current, and fix slow mobile pages.</p><p>Start with a free audit to see exactly which of these is holding your business back.</p>',
   createdAt:'2026-12-18T00:00:00.000Z', updatedAt:'2026-12-18T00:00:00.000Z' },
 { id:'post-seed-2', slug:'google-maps-top-3-for-doctors', status:'draft', lang:'en',
   title:'How Doctors Get Into the Google Maps Top 3',
   excerpt:'Patients choose from the Map Pack. Here is what actually influences which chambers Google shows first — categories, reviews, distance and profile completeness.',
   body:'<p>When a patient searches for a specialist near them, Google Maps shows three results first. Those three chambers get most of the calls.</p><h2>Relevance, distance, prominence</h2><p>Google ranks local results by how relevant your profile is to the search, how close you are, and how prominent and trusted your business appears.</p><h2>What you can control</h2><p>Correct primary category, complete services, accurate chamber hours, real photos, consistent name/address/phone everywhere, and genuine patient reviews answered politely.</p><p>Never buy fake reviews — it risks your profile and your professional reputation.</p>',
   createdAt:'2026-12-18T00:00:00.000Z', updatedAt:'2026-12-18T00:00:00.000Z' },
 { id:'post-seed-3', slug:'ai-search-aeo-geo-explained', status:'draft', lang:'en',
   title:'AI Search Explained: AEO, GEO and LLM SEO for Businesses',
   excerpt:'Customers now ask ChatGPT and Google AI who to choose. AEO and GEO make your business the answer those systems cite.',
   body:'<p>Search is changing: instead of ten blue links, customers increasingly get one generated answer with a few cited businesses.</p><h2>AEO: be the direct answer</h2><p>Answer Engine Optimization structures your pages so featured snippets and voice assistants quote you — clear questions, direct answers, FAQ schema.</p><h2>GEO: be cited by generative AI</h2><p>Generative Engine Optimization makes your content factual, structured and authoritative enough for ChatGPT, Perplexity and AI Overviews to cite.</p><h2>Start with foundations</h2><p>Technical health, clear entities, consistent profiles and honest content are what AI systems trust. That is where we begin.</p>',
   createdAt:'2026-12-18T00:00:00.000Z', updatedAt:'2026-12-18T00:00:00.000Z' },
];

// ---------- CMS 2.0 defaults ----------
function seoDefault(over) {
  const d = { metaTitle:'', metaDescription:'', focusKeyword:'', secondaryKeywords:'',
    ogTitle:'', ogDescription:'', ogImage:'', canonical:'',
    robots:{ index:true, follow:true, noarchive:false, nosnippet:false, maxSnippet:'' },
    schemaType:'WebPage', breadcrumbTitle:'', faq:[] };
  if (over && typeof over === 'object') {
    for (const k of Object.keys(d)) {
      if (over[k] === undefined) continue;
      if (k === 'robots' && over.robots && typeof over.robots === 'object')
        d.robots = { ...d.robots, ...over.robots };
      else d[k] = over[k];
    }
  }
  return d;
}
function menuItem(idv, labelEn, labelBn, url, order) {
  return { id:idv, labelEn, labelBn, url, order, parentId:'' };
}
function defaultMenus() {
  return {
    header: [
      menuItem('menu-home','Home','হোম','/',1),
      menuItem('menu-about','About','আমাদের সম্পর্কে','/about',2),
      menuItem('menu-services','Services','সার্ভিস','/services',3),
      menuItem('menu-industries','Industries','ইন্ডাস্ট্রি','/industries',4),
      menuItem('menu-doctors','Doctors','ডাক্তার','/doctors',5),
      menuItem('menu-doctor-listing','Doctor Listing','ডাক্তার লিস্টিং','/doctor-listing',6),
      menuItem('menu-blog','Blog','ব্লগ','/blog',7),
      menuItem('menu-contact','Contact','যোগাযোগ','/contact',8),
    ],
    footer: [
      menuItem('menu-f-about','About','আমাদের সম্পর্কে','/about',1),
      menuItem('menu-f-industries','Industries','ইন্ডাস্ট্রি','/industries',2),
      menuItem('menu-f-doctors','Doctors','ডাক্তার','/doctors',3),
      menuItem('menu-f-doctor-listing','Doctor Listing','ডাক্তার লিস্টিং','/doctor-listing',35),
      menuItem('menu-f-blog','Blog','ব্লগ','/blog',4),
      menuItem('menu-f-audit','Free SEO Audit','ফ্রি SEO অডিট','/free-seo-audit',5),
      menuItem('menu-f-privacy','Privacy Policy','গোপনীয়তা নীতি','/privacy-policy',6),
      menuItem('menu-f-terms','Terms','শর্তাবলি','/terms',7),
      menuItem('menu-f-disclaimer','Medical Disclaimer','চিকিৎসা ডিসক্লেইমার','/medical-disclaimer',8),
    ],
  };
}
function defaultAppearance() {
  return { siteTitleEn:'SEO Service By Ajay', siteTitleBn:'SEO Service By Ajay',
    taglineEn:'Transform Your Rankings', taglineBn:'Transform Your Rankings',
    logoUrl:'/assets/logo.png',
    colors:{ navy:'#5B2EE5', blue:'#5B2EE5', gold:'#7C4DFF' },
    ctaTextEn:'Free SEO Audit', ctaTextBn:'ফ্রি SEO অডিট', ctaLink:'/free-seo-audit',
    footerTextEn:'Founded by Ajay Ghosh, SEO and AI Search Specialist. Based in Bangladesh, serving local and global clients.',
    footerTextBn:'প্রতিষ্ঠাতা Ajay Ghosh, SEO ও AI সার্চ বিশেষজ্ঞ। বাংলাদেশভিত্তিক, স্থানীয় ও বৈশ্বিক ক্লায়েন্টদের সেবা দিচ্ছি।',
    social:{ facebook:'https://www.facebook.com/SEOServiceByAjay', linkedin:'', instagram:'', youtube:'', x:'' },
    whatsapp:'+8801939413702', whatsappFloat:true, customCss:'' };
}
function defaultSettings() {
  return { ga4:'', gsc:'', siteUrl:SITE, email:'ajayghoshseo@gmail.com',
    phone:'+8801939413702', whatsapp:'+8801939413702', timezone:'Asia/Dhaka',
    language:'en', postsPerPage:9, commentsEnabled:true, commentModeration:true,
    smtp:{ host:'', port:'', user:'', pass:'', from:'', secure:true },
    robotsTxt:'', indexNowKey:'',
    seoGlobal:{ titleSeparator:'|',
      localBusiness:{ name:'SEO Service By Ajay', type:'Organization', phone:'+8801939413702', address:'' },
      breadcrumbs:true,
      sitemap:{ pages:true, posts:true, services:true, industries:true, doctors:true } } };
}
// Fill missing keys of `target` from `defaults` (deep for plain objects),
// never overwriting a value that is already present.
function fillDefaults(target, defaults) {
  for (const k of Object.keys(defaults)) {
    const dv = defaults[k];
    if (target[k] === undefined) target[k] = clone(dv);
    else if (dv && typeof dv === 'object' && !Array.isArray(dv) &&
             target[k] && typeof target[k] === 'object' && !Array.isArray(target[k]))
      fillDefaults(target[k], dv);
  }
  return target;
}


// ---------- Doctor listing plans ----------
const DOCTOR_PLANS = {
  free: { key:'free', price:0, labelEn:'Free first month', labelBn:'প্রথম মাস ফ্রি' },
  yearly: { key:'yearly', price:299, labelEn:'Yearly renewal', labelBn:'বার্ষিক রিনিউয়াল' },
  lifetime: { key:'lifetime', price:599, labelEn:'Lifetime', labelBn:'লাইফটাইম' },
};
function addDays(iso, days) {
  const d = new Date(iso || Date.now());
  if (isNaN(d)) return null;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}
function addYears(iso, years) {
  const d = new Date(iso || Date.now());
  if (isNaN(d)) return null;
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString();
}
function normalizeDoctor(d) {
  if (!d || typeof d !== 'object') return d;
  if (!DOCTOR_PLANS[d.plan]) d.plan = 'free';
  if (!['free','unpaid','paid'].includes(d.paymentStatus))
    d.paymentStatus = d.plan === 'free' ? 'free' : 'unpaid';
  if (!Array.isArray(d.payments)) d.payments = [];
  for (const k of ['facebook','linkedin','youtube','instagram','x','gbp','googleMaps',
    'whatsapp','consultationFee','languages','bio','services'])
    if (d[k] === undefined) d[k] = '';
  if (d.onlineConsultation === undefined) d.onlineConsultation = false;
  if (d.status === 'approved') {
    if (!d.listingStartAt) d.listingStartAt = d.approvedAt || d.createdAt || new Date().toISOString();
    if (d.plan === 'lifetime' && d.paymentStatus === 'paid') d.expiresAt = null;
    else if (!d.expiresAt) d.expiresAt = addDays(d.listingStartAt, 30);
  }
  return d;
}
function doctorExpired(d, now) {
  if (!d || d.status !== 'approved') return false;
  if (d.plan === 'lifetime' && d.paymentStatus === 'paid') return false;
  if (!d.expiresAt) return false;
  return new Date(d.expiresAt).getTime() <= (now || Date.now());
}
function isDoctorActive(d, now) {
  return !!d && d.status === 'approved' && !doctorExpired(d, now);
}
function doctorDaysLeft(d, now) {
  if (!d || !d.expiresAt || (d.plan === 'lifetime' && d.paymentStatus === 'paid')) return null;
  return Math.ceil((new Date(d.expiresAt).getTime() - (now || Date.now())) / 86400000);
}
function doctorComputed(d, now) {
  const expired = doctorExpired(d, now);
  const daysLeft = doctorDaysLeft(d, now);
  return { ...d, expired, active: isDoctorActive(d, now), daysLeft,
    expiringSoon: !expired && daysLeft !== null && daysLeft <= 7 };
}

// Idempotent CMS 2.0 migration. Runs on every read; only fills what is
// missing, never resets admin/users/content. Pages/services/industries are
// seeded from _seed.json only when missing or empty.
function ensureCms(db) {
  if (!db || typeof db !== 'object') db = {};
  if (db.admin === undefined) db.admin = null;
  for (const k of ['doctors','specialties','areas','leads','corrections','posts'])
    if (!Array.isArray(db[k])) db[k] = [];
  if (!db.settings || typeof db.settings !== 'object') db.settings = {};
  fillDefaults(db.settings, defaultSettings());
  db.cmsVersion = 3;
  if (!Array.isArray(db.users)) db.users = [];
  // Legacy single-admin -> users[] (same salt/hash: existing password keeps working).
  if (db.admin && db.admin.salt && db.admin.hash &&
      !db.users.some(u => u && u.id === 'user-admin')) {
    db.users.unshift({ id:'user-admin', username:'admin', email:'ajayghoshseo@gmail.com',
      displayName:'Ajay Ghosh', role:'administrator', salt:db.admin.salt, hash:db.admin.hash,
      failed:db.admin.failed || 0, lockUntil:db.admin.lockUntil || 0,
      createdAt:new Date().toISOString() });
  }
  if (!Array.isArray(db.pages) || !db.pages.length) db.pages = clone(SEED.pages || []);
  if (!Array.isArray(db.services) || !db.services.length) db.services = clone(SEED.services || []);
  if (!Array.isArray(db.industries) || !db.industries.length) db.industries = clone(SEED.industries || []);
  for (const k of ['categories','tags','media','comments','redirects','notFound','activity','templates'])
    if (!Array.isArray(db[k])) db[k] = [];
  if (!db.menus || typeof db.menus !== 'object') db.menus = defaultMenus();
  if (!Array.isArray(db.menus.header)) db.menus.header = defaultMenus().header;
  if (!Array.isArray(db.menus.footer)) db.menus.footer = defaultMenus().footer;
  // Admin is private: strip any admin menu item; ensure Doctor Listing exists.
  for (const which of ['header','footer']) {
    db.menus[which] = db.menus[which].filter(it => it &&
      !/^\/(bn\/)?admin(\/|$)/.test(String(it.url || '')) &&
      !/^(admin|admin panel|admin login)$/i.test(String(it.labelEn || '').trim()));
    if (!db.menus[which].some(it => String(it.url || '').replace(/\/$/,'') === '/doctor-listing')) {
      const item = which === 'header'
        ? menuItem('menu-doctor-listing','Doctor Listing','ডাক্তার লিস্টিং','/doctor-listing',6)
        : menuItem('menu-f-doctor-listing','Doctor Listing','ডাক্তার লিস্টিং','/doctor-listing',35);
      const idx = db.menus[which].findIndex(it => String(it.url || '') === '/doctors');
      if (idx >= 0) db.menus[which].splice(idx + 1, 0, item); else db.menus[which].push(item);
    }
  }
  // Add newly seeded built-in pages (e.g. doctor-listing) to existing DBs.
  for (const sp of (SEED.pages || [])) {
    if (sp && sp.builtin && !db.pages.some(pg => pg &&
        (pg.lang || 'en') === (sp.lang || 'en') &&
        String(pg.path || '').replace(/^\/+|\/+$/g,'') === String(sp.path || '').replace(/^\/+|\/+$/g,'')))
      db.pages.push(clone(sp));
  }
  for (const d of db.doctors) normalizeDoctor(d);
  if (!db.appearance || typeof db.appearance !== 'object') db.appearance = {};
  fillDefaults(db.appearance, defaultAppearance());
  for (const p of db.posts) {
    if (!p || typeof p !== 'object') continue;
    if (!Array.isArray(p.categories)) p.categories = [];
    if (!Array.isArray(p.tags)) p.tags = [];
    if (p.featuredImage === undefined) p.featuredImage = '';
    if (!p.authorId) p.authorId = 'user-admin';
    if (!p.authorName) p.authorName = 'Ajay Ghosh';
    if (p.publishAt === undefined) p.publishAt = null;
    p.seo = seoDefault(p.seo);
  }
  for (const s of [...db.services, ...db.industries]) {
    if (!s || typeof s !== 'object') continue;
    if (!s.seo || typeof s.seo !== 'object') s.seo = {};
    s.seo.en = seoDefault(s.seo.en);
    s.seo.bn = seoDefault(s.seo.bn);
    for (const lg of ['en','bn']) {
      if (!s[lg] || typeof s[lg] !== 'object') s[lg] = {};
      if (s[lg].h1 === undefined) s[lg].h1 = '';
      if (s[lg].body === undefined) s[lg].body = '';
      if (s[lg].builder === undefined) s[lg].builder = null;
    }
  }
  for (const pg of [...db.pages, ...db.posts, ...db.services, ...db.industries]) {
    if (!pg || typeof pg !== 'object') continue;
    if (pg.featuredImage === undefined) pg.featuredImage = '';
    if (pg.featuredImageAlt === undefined) pg.featuredImageAlt = '';
    if (pg.featuredImageTitle === undefined) pg.featuredImageTitle = '';
    if (pg.featuredImageCaption === undefined) pg.featuredImageCaption = '';
    if (pg.showFeaturedImage === undefined) pg.showFeaturedImage = false;
  }
  // Featured image = search/share only (Ajay 2026-12-18): one-time migration
  // turns show-on-page OFF for every existing record. The editor toggle can
  // still turn it back on per page afterwards (flag prevents re-forcing).
  if (!db.settings.featuredImageSearchOnlyV1) {
    for (const pg of [...db.pages, ...db.posts, ...db.services, ...db.industries])
      if (pg && typeof pg === 'object') pg.showFeaturedImage = false;
    db.settings.featuredImageSearchOnlyV1 = true;
  }

  // Featured images seed (Ajay approved 2026-12-19): 18 branded 1200x630
  // images in dist/assets/featured/ for Home, Doctor Listing + 16 services.
  // SEARCH-ONLY: showFeaturedImage stays OFF (Google search/Images, OG,
  // schema, sitemap image, cards only — never page heading/hero/body).
  // One-time + idempotent: only fills records whose featured image is empty
  // or the default logo, so a later admin change is never overwritten.
  if (!db.settings.featuredImagesSeedV1) {
    const F = (file, alt, size) => ({ file, alt, size,
      url: '/assets/featured/' + file });
    const pageFeatured = {
      '': F('seo-service-by-ajay-bangladesh.jpg',
        'SEO Service By Ajay - SEO AEO GEO specialist in Bangladesh', 74494),
      'doctor-listing': F('doctor-listing-bangladesh.jpg',
        'Doctor Listing by SEO Service By Ajay in Bangladesh', 70927),
    };
    const serviceFeatured = {
      'local-seo': F('local-seo-service-bangladesh.jpg', 'Local SEO by SEO Service By Ajay in Bangladesh', 63243),
      'google-business-profile-optimization': F('google-business-profile-optimization.jpg', 'GBP Optimization by SEO Service By Ajay in Bangladesh', 80940),
      'national-seo': F('national-seo-service.jpg', 'National SEO by SEO Service By Ajay in Bangladesh', 64230),
      'international-seo': F('international-seo-service.jpg', 'International SEO by SEO Service By Ajay in Bangladesh', 68007),
      'on-page-seo': F('on-page-seo-service.jpg', 'On-Page SEO by SEO Service By Ajay in Bangladesh', 66225),
      'technical-seo': F('technical-seo-service.jpg', 'Technical SEO by SEO Service By Ajay in Bangladesh', 64780),
      'off-page-seo-link-building': F('off-page-seo-link-building.jpg', 'Off-Page SEO by SEO Service By Ajay in Bangladesh', 78280),
      'content-seo': F('content-seo-service.jpg', 'Content SEO by SEO Service By Ajay in Bangladesh', 63435),
      'ecommerce-seo': F('ecommerce-seo-service.jpg', 'E-commerce SEO by SEO Service By Ajay in Bangladesh', 66939),
      'b2b-seo': F('b2b-seo-service.jpg', 'B2B SEO by SEO Service By Ajay in Bangladesh', 63995),
      'entity-seo': F('entity-seo-service.jpg', 'Entity SEO by SEO Service By Ajay in Bangladesh', 62639),
      'aeo': F('aeo-answer-engine-optimization.jpg', 'AEO by SEO Service By Ajay in Bangladesh', 55853),
      'geo': F('geo-generative-engine-optimization.jpg', 'GEO by SEO Service By Ajay in Bangladesh', 56877),
      'llm-seo-ai-search-optimization': F('llm-seo-ai-search-optimization.jpg', 'AI Search by SEO Service By Ajay in Bangladesh', 76987),
      'seo-audit': F('seo-audit-service.jpg', 'SEO Audit by SEO Service By Ajay in Bangladesh', 64436),
      'doctor-medical-seo': F('doctor-medical-seo-service.jpg', 'Doctor SEO by SEO Service By Ajay in Bangladesh', 71653),
    };
    const isDefaultImg = u => !u || /logo\.png/i.test(String(u));
    const applyFeatured = (rec, f) => {
      if (!rec || typeof rec !== 'object' || !f) return;
      if (!isDefaultImg(rec.featuredImage) && rec.featuredImage !== f.url) return;
      rec.featuredImage = f.url;
      rec.featuredImageAlt = f.alt;
      rec.featuredImageTitle = f.alt;
      rec.featuredImageCaption = f.alt;
      rec.showFeaturedImage = false;
    };
    const applyOg = (seo, f) => {
      if (!seo || typeof seo !== 'object' || !f) return;
      if (isDefaultImg(seo.ogImage) || seo.ogImage === f.url) {
        seo.ogImage = f.url;
        seo.ogImageAlt = f.alt;
      }
    };
    for (const pg of db.pages) {
      if (!pg || typeof pg !== 'object') continue;
      const inner = String(pg.path || '').replace(/^\/+|\/+$/g, '');
      const f = pageFeatured[inner];
      if (!f) continue;
      const before = pg.featuredImage;
      applyFeatured(pg, f);
      if (pg.featuredImage === f.url && (isDefaultImg(before) || before === f.url)) {
        if (!pg.seo || typeof pg.seo !== 'object') pg.seo = {};
        applyOg(pg.seo, f);
      }
    }
    for (const svc of db.services) {
      if (!svc || typeof svc !== 'object') continue;
      const f = serviceFeatured[svc.slug];
      if (!f) continue;
      const before = svc.featuredImage;
      applyFeatured(svc, f);
      if (svc.featuredImage === f.url && (isDefaultImg(before) || before === f.url)) {
        if (!svc.seo || typeof svc.seo !== 'object') svc.seo = {};
        for (const lg of ['en', 'bn']) {
          if (!svc.seo[lg] || typeof svc.seo[lg] !== 'object') svc.seo[lg] = {};
          applyOg(svc.seo[lg], f);
        }
      }
    }
    // Media Library entries (static public URLs; keyword filenames kept).
    for (const f of [...Object.values(pageFeatured), ...Object.values(serviceFeatured)]) {
      const idv = 'featured-' + f.file.replace(/\.jpg$/i, '');
      if (!db.media.some(m => m && (m.id === idv || m.url === f.url)))
        db.media.push({ id: idv, filename: f.file, alt: f.alt, title: f.alt,
          caption: f.alt, mime: 'image/jpeg', size: f.size, width: 1200, height: 630,
          uploadedBy: 'user-admin', createdAt: '2026-12-19T00:00:00.000Z',
          path: '', url: f.url });
    }
    db.settings.featuredImagesSeedV1 = true;
  }
  for (const pg of [...db.pages, ...db.posts]) {
    if (!pg || typeof pg !== 'object') continue;
    if (pg.h1 === undefined) pg.h1 = '';
    if (pg.builder === undefined) pg.builder = null;
  }
  for (const pg of db.pages) {
    if (pg && typeof pg === 'object') pg.seo = seoDefault(pg.seo);
  }
  return db;
}

function emptyDb() {
  return ensureCms({ admin: null, doctors: [], specialties: [], areas: [], leads: [],
    corrections: [], posts: clone(SEED_POSTS), settings: { ga4: '', gsc: '', siteUrl: SITE } });
}
let __dbCache={at:0,text:null};
async function readDb() {
  // 120s in-memory cache of raw DB text: one Blob read per instance per
  // 2 min instead of per page view (per-request reads exhausted the Blob
  // usage quota and suspended the store on 2026-12-25, 500ing the site).
  if(__dbCache.text && Date.now()-__dbCache.at<120000){
    const db=ensureCms(JSON.parse(__dbCache.text));
    Object.defineProperty(db,'__rev',{value:db.rev||0,enumerable:false,writable:true});
    return db;
  }
  try{ return await readDbFresh(); }
  catch(e){
    // Blob unavailable (e.g. quota-suspended): serve seed content so the
    // public site stays up; writeDb refuses fallback DBs, protecting data.
    console.error('readDb fallback:',e&&e.message);
    const db=emptyDb();
    Object.defineProperty(db,'__fallback',{value:true,enumerable:false});
    return db;
  }
}
async function readDbFresh() {
  // useCache:false is essential: a default private-blob get() can serve the
  // CDN-cached previous version for up to 60s after an overwrite. That made
  // admin setup appear not to persist, and a write built on a stale read
  // (e.g. lead-delete right after setup) erased the admin record for good.
  const r = await get(DB_PATH, { access: 'private', useCache: false });
  if (!r || r.statusCode === 404) return emptyDb();
  if (r.statusCode !== 200 || !r.stream) throw new Error('DB read failed: ' + r.statusCode);
  const text = await new Response(r.stream).text();
  __dbCache={at:Date.now(),text};
  const db = ensureCms(JSON.parse(text));
  // Remember the revision we read so writeDb can refuse to clobber newer data.
  Object.defineProperty(db, '__rev', { value: db.rev || 0, enumerable: false, writable: true });
  return db;
}
async function writeDb(db) {
  if(db.__fallback) throw new Error('Database temporarily unavailable, please try again shortly.');
  // Optimistic-concurrency guard (v1): re-read fresh (uncached) right before
  // writing; if another request saved since our read, fail loudly instead of
  // silently overwriting its changes. (Blob ifMatch/etag from get() proved
  // unreliable here: ETag mismatch on an unchanged blob.)
  if (db.__rev !== undefined) {
    const cur = await get(DB_PATH, { access: 'private', useCache: false });
    if (cur && cur.statusCode === 200 && cur.stream) {
      const curDb = JSON.parse(await new Response(cur.stream).text());
      if ((curDb.rev || 0) !== db.__rev)
        throw new Error('DB conflict: data changed since read, please retry.');
    }
  }
  db.rev = (db.__rev || 0) + 1;
  const r = await put(DB_PATH, JSON.stringify(db), { access: 'private', addRandomSuffix: false,
    allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
  if (db.__rev !== undefined) db.__rev = db.rev;
  __dbCache={at:Date.now(),text:JSON.stringify(db)};
  return r;
}
function secret() {
  if (!process.env.ADMIN_SECRET) throw new Error('ADMIN_SECRET not set');
  return process.env.ADMIN_SECRET;
}
function hmac(data) { return crypto.createHmac('sha256', secret()).update(data).digest('base64url'); }
function makeSession(user) {
  const exp = Date.now() + 7 * 24 * 3600 * 1000;
  const u = user || {};
  const payload = Buffer.from(JSON.stringify({ exp, n: crypto.randomBytes(8).toString('hex'),
    uid: u.id || u.uid || 'user-admin', username: u.username || 'admin',
    role: u.role || 'administrator' })).toString('base64url');
  return payload + '.' + hmac(payload);
}
// Returns the session payload object {exp,n,uid,username,role} or false.
// Legacy tokens (no uid) map to the original administrator.
function checkSession(req) {
  const cookie = (req.headers && req.headers.cookie) || '';
  const m = cookie.match(/(?:^|;\s*)admin_session=([^;]+)/);
  const auth = (req.headers && req.headers.authorization) || '';
  const token = m ? decodeURIComponent(m[1]) : (auth.startsWith('Bearer ') ? auth.slice(7) : '');
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = hmac(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const p = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!p.exp || p.exp <= Date.now()) return false;
    if (!p.uid) return { exp:p.exp, n:p.n, uid:'user-admin', username:'admin', role:'administrator' };
    return p;
  } catch { return false; }
}
function sessionCookie(value, maxAge) {
  return `admin_session=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function hashPassword(password, salt) { return crypto.scryptSync(password, salt, 64).toString('hex'); }
function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'profile';
}
function id(prefix) { return prefix + '-' + Date.now().toString(36) + crypto.randomBytes(4).toString('hex'); }
function clean(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 500); }

function logActivity(db, user, action, detail) {
  if (!Array.isArray(db.activity)) db.activity = [];
  const username = (user && (user.username || user.displayName)) ||
    (typeof user === 'string' ? user : 'system');
  db.activity.unshift({ id: id('act'), at: new Date().toISOString(), username,
    action: clean(action, 80), detail: clean(detail, 500) });
  if (db.activity.length > 500) db.activity.length = 500;
}
function isLivePost(p, now) {
  if (!p) return false;
  const t = now || Date.now();
  if (p.status === 'published') return !p.publishAt || new Date(p.publishAt).getTime() <= t;
  if (p.status === 'scheduled') return !!p.publishAt && new Date(p.publishAt).getTime() <= t;
  return false;
}

// ---------- HTML sanitizer (allowlist) ----------
// Keeps the markup the seeded pages/forms, the rich-text editor and the
// Elementor-style builder produce (sections/widgets with data-el /
// data-el-settings / data-faq attributes, inline styles, tab inputs);
// strips script/object/embed/math (with contents), on* handlers,
// javascript:/vbscript:/data:text URLs and dangerous style constructs.
// <iframe> survives ONLY for allowlisted embeds: youtube-nocookie.com/embed,
// player.vimeo.com/video and Google Maps embeds.
const ALLOWED_TAGS = new Set(('a abbr article aside b blockquote br button caption cite code ' +
  'dd details div dl dt em figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr i img ' +
  'iframe input label li main mark nav ol option p pre q s section select small span strong sub ' +
  'summary sup table tbody td textarea tfoot th thead time tr u ul video source ' +
  'svg path rect circle g defs lineargradient stop').split(' '));
const DROP_WITH_CONTENT = new Set(['script','style','object','embed','noscript',
  'template','math','link','meta','base','title','head','frame','frameset','applet']);
const VOID_TAGS = new Set(['br','hr','img','input','source']);
const ALLOWED_ATTRS = new Set(('class id title lang dir role tabindex href target rel src alt ' +
  'width height loading decoding for name value type placeholder rows cols autocomplete accept ' +
  'checked selected disabled required readonly multiple min max step pattern colspan rowspan ' +
  'scope datetime cite controls poster preload muted loop playsinline method enctype ' +
  'allowfullscreen referrerpolicy allow viewbox fill stroke d cx cy r x y rx ry ' +
  'stop-color offset gradientunits x1 y1 x2 y2 transform opacity fill-rule clip-rule ' +
  'aria-label aria-hidden aria-expanded aria-current aria-describedby').split(' '));
function safeUrl(value, isImg) {
  const v = String(value || '').trim();
  if (!v) return '';
  if (/^(https?:|mailto:|tel:|sms:)/i.test(v)) return v;
  if (/^(\/|#|\?|\.\/|\.\.\/)/.test(v)) return v;
  if (isImg && /^data:image\/(jpeg|png|webp|gif);base64,/i.test(v)) return v;
  if (/^[a-z0-9][a-z0-9\-._~\/]*$/i.test(v) && !v.includes(':')) return v; // plain relative path
  return '';
}
function decodeEntities(v) {
  // Attribute values arrive entity-encoded (data-faq JSON uses &quot;);
  // decode once, then esc() re-encodes on output — otherwise &quot; would
  // double-encode to &amp;quot; and break JSON.parse(dataset.faq).
  return String(v == null ? '' : v)
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d))
    .replace(/&quot;/gi, '"').replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&');
}
// Returns a normalized https embed URL, or '' when the iframe is not an
// allowlisted YouTube (nocookie) / Vimeo / Google Maps embed.
function safeIframeSrc(value) {
  let v = decodeEntities(String(value || '')).trim();
  if (v.startsWith('//')) v = 'https:' + v;
  let u;
  try { u = new URL(v); } catch (e) { return ''; }
  if (u.protocol !== 'https:') return '';
  const host = u.hostname.toLowerCase(), path = u.pathname;
  if ((host === 'youtube-nocookie.com' || host === 'www.youtube-nocookie.com') &&
      /^\/embed\/[\w-]+/.test(path)) return u.toString();
  if (host === 'player.vimeo.com' && /^\/video\/\d+/.test(path)) return u.toString();
  if ((host === 'www.google.com' || host === 'google.com' || host === 'maps.google.com') &&
      path.startsWith('/maps') &&
      (path.startsWith('/maps/embed') || u.searchParams.get('output') === 'embed'))
    return u.toString();
  return '';
}
function cleanStyle(val) {
  // Keep builder/editor inline styles; drop dangerous declarations only.
  const keep = [];
  for (const decl of String(val || '').split(';')) {
    const d = decl.trim();
    if (!d) continue;
    if (/expression|javascript:|vbscript:|behavior|-moz-binding|</i.test(d)) continue;
    const urls = [...d.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)];
    if (/url\s*\(/i.test(d) && (!urls.length ||
        urls.some(m => !safeUrl(decodeEntities(m[2]), true)))) continue;
    keep.push(d);
  }
  return keep.join('; ');
}
function sanitizeHtml(input, maxLen) {
  let htmlStr = String(input == null ? '' : input).slice(0, maxLen || 600000);
  htmlStr = htmlStr.replace(/<!--[\s\S]*?-->/g, '');
  let out = '';
  const dropStack = []; // tags whose contents are being dropped
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let last = 0, m;
  while ((m = tagRe.exec(htmlStr)) !== null) {
    if (!dropStack.length) out += htmlStr.slice(last, m.index);
    last = tagRe.lastIndex;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const selfClose = m[4] === '/' || VOID_TAGS.has(tag);
    if (dropStack.length) {
      const top = dropStack[dropStack.length - 1];
      if (!closing && !selfClose && tag === top) dropStack.push(tag);
      else if (closing && tag === top) dropStack.pop();
      continue;
    }
    if (DROP_WITH_CONTENT.has(tag)) {
      if (!closing && !selfClose) dropStack.push(tag);
      continue;
    }
    if (!ALLOWED_TAGS.has(tag)) continue; // strip tag, keep inner text
    if (closing) {
      if (!VOID_TAGS.has(tag)) out += '</' + (tag === 'lineargradient' ? 'linearGradient' : tag) + '>';
      continue;
    }
    if (tag === 'iframe') {
      const srcM = m[3].match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const rawSrc = srcM ? (srcM[1] !== undefined ? srcM[1] : (srcM[2] !== undefined ? srcM[2] : srcM[3])) : '';
      if (!safeIframeSrc(rawSrc)) { if (!selfClose) dropStack.push('iframe'); continue; }
    }
    // attributes
    let attrs = '';
    const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let am;
    const seen = new Set();
    while ((am = attrRe.exec(m[3])) !== null) {
      const name = am[1].toLowerCase();
      let val = decodeEntities(am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : '')));
      if (seen.has(name)) continue;
      seen.add(name);
      if (name.startsWith('on')) continue;
      if (name === 'style') {
        const cleaned = cleanStyle(val);
        if (cleaned) attrs += ' style="' + esc(cleaned) + '"';
        continue;
      }
      if (name === 'allow' && tag !== 'iframe') continue;
      if (name === 'allowfullscreen') {
        if (tag === 'iframe') attrs += ' allowfullscreen';
        continue;
      }
      if (name === 'referrerpolicy' &&
          !/^(no-referrer|no-referrer-when-downgrade|origin|origin-when-cross-origin|same-origin|strict-origin|strict-origin-when-cross-origin|unsafe-url)$/i.test(val)) continue;
      if (!ALLOWED_ATTRS.has(name) && !name.startsWith('aria-') && !name.startsWith('data-')) continue;
      if (name === 'href' || name === 'src' || name === 'poster' || name === 'cite') {
        val = (tag === 'iframe' && name === 'src') ? safeIframeSrc(val) : safeUrl(val, tag === 'img');
        if (!val) continue;
      }
      if (name === 'target' && !/^(_blank|_self|_parent|_top)$/.test(val)) continue;
      if (name === 'type' && tag === 'input' &&
          !/^(text|email|tel|url|number|date|time|hidden|checkbox|radio|file|search|password|submit|button)$/i.test(val)) continue;
      if (name === 'method') val = 'post';
      attrs += ' ' + (name === 'viewbox' ? 'viewBox' : name) + '="' + esc(val) + '"';
    }
    if (tag === 'a' && /target="_blank"/.test(attrs) && !/rel=/.test(attrs))
      attrs += ' rel="noopener"';
    out += '<' + (tag === 'lineargradient' ? 'linearGradient' : tag) + attrs + '>' + (tag === 'iframe' && selfClose ? '</iframe>' : '');
  }
  if (!dropStack.length) out += htmlStr.slice(last);
  return out;
}

// ---------- Elementor builder JSON ----------
// Accepts the builderJson from onApply(html, builderJson): an object/array
// (or a JSON string of one), capped at ~500KB serialized. `undefined`
// means "not sent" and keeps the existing value; explicit null clears it.
// Throws an Error with .status=400 on invalid input.
const BUILDER_MAX = 500 * 1024;
function validateBuilder(input, existing) {
  if (input === undefined) return existing === undefined ? null : existing;
  if (input === null || input === '') return null;
  let v = input;
  if (typeof v === 'string') {
    if (v.length > BUILDER_MAX) { const e = new Error('Builder data is too large (max 500KB).'); e.status = 400; throw e; }
    try { v = JSON.parse(v); } catch (e2) {
      const e = new Error('Builder data is not valid JSON.'); e.status = 400; throw e; }
  }
  if (!v || typeof v !== 'object') {
    const e = new Error('Builder data must be an object or array.'); e.status = 400; throw e; }
  let serialized;
  try { serialized = JSON.stringify(v); } catch (e2) {
    const e = new Error('Builder data could not be serialized.'); e.status = 400; throw e; }
  if (!serialized || serialized.length > BUILDER_MAX) {
    const e = new Error('Builder data is too large (max 500KB).'); e.status = 400; throw e; }
  let nodes = 0;
  const walk = (node, depth) => {
    if (depth > 40 || ++nodes > 20000) {
      const e = new Error('Builder data is too deeply nested.'); e.status = 400; throw e; }
    if (Array.isArray(node)) { for (const x of node) walk(x, depth + 1); return; }
    if (node && typeof node === 'object') {
      for (const k of Object.keys(node)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
          const e = new Error('Builder data contains a forbidden key.'); e.status = 400; throw e; }
        walk(node[k], depth + 1);
      }
    }
  };
  walk(v, 0);
  return v;
}
function cleanH1(v, existing) {
  if (v === undefined) return existing || '';
  return clean(String(v == null ? '' : v).replace(/<[^>]*>/g, ' '), 300);
}

export { SITE, SEED_POSTS, emptyDb, readDb, writeDb, makeSession, checkSession,
  sessionCookie, hashPassword, json, readBody, esc, slugify, id, clean, put, get, del,
  ensureCms, sanitizeHtml, safeIframeSrc, validateBuilder, cleanH1, seoDefault, logActivity, isLivePost, defaultMenus,
  DOCTOR_PLANS, addDays, addYears, normalizeDoctor, doctorExpired, isDoctorActive,
  doctorDaysLeft, doctorComputed,
  defaultAppearance, defaultSettings, fillDefaults, clone };
