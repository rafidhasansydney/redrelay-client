export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function jsonRequest(path, options = {}) {
  const response = await fetch(path, { ...options, credentials: 'same-origin', cache: 'no-store' });
  let data;
  try { data = await response.json(); } catch { throw new ApiError(response.status || 502, 'The server returned an invalid response. Please retry.'); }
  if (!response.ok) throw new ApiError(response.status, data?.message || 'The server could not complete this request.');
  return data;
}

export const authRequest = (path, options = {}) => jsonRequest('/api/auth/' + path, options);

export async function apiRequest(path, { auth = false, body, headers, ...options } = {}) {
  const requestHeaders = new Headers(headers);
  if (body !== undefined) requestHeaders.set('Content-Type', 'application/json');
  if (auth) {
    const result = await authRequest('token');
    if (!result?.token) throw new ApiError(401, 'Please sign in.');
    requestHeaders.set('Authorization', 'Bearer ' + result.token);
  }
  return jsonRequest('/api/' + path, { ...options, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body) });
}
