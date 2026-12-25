import { runApi } from '../api/_entry.js';
export async function onRequest(context) {
  const { request, env, params } = context;
  const id = Array.isArray(params.path) ? params.path[0] : params.path;
  const u = new URL(request.url);
  u.pathname = '/api/app';
  u.search = '?action=media-file&id=' + encodeURIComponent(id || '');
  return runApi(request, env, u);
}
