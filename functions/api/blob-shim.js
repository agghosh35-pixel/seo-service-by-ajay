// Vercel Blob API shim backed by Cloudflare KV (binding DB_KV).
// In-isolate write-through cache mitigates KV eventual consistency for the
// revision guard in _lib.writeDb (re-read right after write).
const cache = new Map();
function kv() {
  const b = globalThis.__DB_KV;
  if (!b) throw new Error('DB_KV binding missing');
  return b;
}
async function put(path, data, opts) {
  const buf = typeof data === 'string' ? new TextEncoder().encode(data)
    : (Buffer.isBuffer(data) ? new Uint8Array(data) : new Uint8Array(data));
  const contentType = (opts && opts.contentType) || 'application/octet-stream';
  cache.set(path, { buf, contentType });
  await kv().put(path, buf, { metadata: { contentType } });
  return { pathname: path, contentType };
}
async function get(path) {
  const hit = cache.get(path);
  if (hit) return { statusCode: 200, stream: new Response(hit.buf).body,
    blob: { contentType: hit.contentType, pathname: path } };
  const r = await kv().getWithMetadata(path, { type: 'arrayBuffer' });
  if (!r || !r.value) return { statusCode: 404, stream: null, blob: null };
  const buf = new Uint8Array(r.value);
  const contentType = (r.metadata && r.metadata.contentType) || 'application/octet-stream';
  cache.set(path, { buf, contentType });
  return { statusCode: 200, stream: new Response(buf).body,
    blob: { contentType, pathname: path } };
}
async function del(path) { cache.delete(path); await kv().delete(path); }
export { put, get, del };
