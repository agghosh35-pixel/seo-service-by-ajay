import { runApi, corsHeaders } from './_entry.js';
export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS')
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  return runApi(request, env, new URL(request.url));
}
