// Shared Pages Function entry: adapts the ported Vercel handler (CommonJS)
// to Cloudflare Pages Functions with KV-backed storage (binding DB_KV).
import handler from './_handler.js';

const ALLOWED_ORIGINS = new Set([
  'https://agghosh35-pixel.github.io',
  'https://seo-service-by-ajay.vercel.app',
]);

function corsHeaders(req) {
  const origin = req.headers.get('Origin') || '';
  if (!ALLOWED_ORIGINS.has(origin) && !/\.pages\.dev$/.test(new URL(req.url).hostname)) return {};
  return {
    'Access-Control-Allow-Origin': origin || new URL(req.url).origin,
    'Access-Control-Allow-Methods': 'GET,POST,HEAD,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,X-CMS,Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Vary': 'Origin',
  };
}

async function ensureSecret(env) {
  if (!globalThis.process) globalThis.process = { env: {} };
  if (!globalThis.process.env) globalThis.process.env = {};
  if (env.ADMIN_SECRET) { globalThis.process.env.ADMIN_SECRET = env.ADMIN_SECRET; return; }
  if (globalThis.process.env.ADMIN_SECRET) return;
  // No env secret configured: generate once and persist in KV (never in code).
  let secret = env.DB_KV ? await env.DB_KV.get('__admin_secret') : null;
  if (!secret) {
    secret = [...crypto.getRandomValues(new Uint8Array(32))]
      .map(b => b.toString(16).padStart(2, '0')).join('');
    if (env.DB_KV) await env.DB_KV.put('__admin_secret', secret);
  }
  globalThis.process.env.ADMIN_SECRET = secret;
}

async function runApi(request, env, url) {
  globalThis.__DB_KV = env.DB_KV;
  await ensureSecret(env);
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  headers['x-forwarded-for'] = request.headers.get('CF-Connecting-IP') || 'unknown';
  let body;
  if (request.method === 'POST') {
    const text = await request.text();
    if (text.length > 8 * 1024 * 1024)
      return new Response(JSON.stringify({ error: 'Body too large.' }),
        { status: 413, headers: { 'Content-Type': 'application/json' } });
    try { body = text ? JSON.parse(text) : {}; } catch (e) { body = {}; }
  }
  const req = { method: request.method, url: url.pathname + url.search, headers, body };
  const resHeaders = new Headers();
  let status = 200, payload = null, ended = false;
  const res = {
    set statusCode(v) { status = v; },
    get statusCode() { return status; },
    setHeader(k, v) { resHeaders.set(k, String(v)); },
    end(data) { payload = data === undefined ? null : data; ended = true; },
  };
  await handler(req, res);
  if (!ended) payload = '';
  for (const [k, v] of Object.entries(corsHeaders(request))) resHeaders.set(k, v);
  return new Response(payload, { status, headers: resHeaders });
}

export { runApi, corsHeaders };
