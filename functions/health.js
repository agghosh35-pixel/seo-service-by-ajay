export async function onRequest(context) {
  return Response.json({ ok: true, service: 'seo-service-by-ajay-backend',
    storage: context.env.DB_KV ? 'cloudflare-kv' : 'kv-binding-missing',
    time: new Date().toISOString() });
}
