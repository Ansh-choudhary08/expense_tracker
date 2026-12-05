const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

/**
 * Fetch wrapper that sends cookies with every request and throws Error on non-2xx JSON responses.
 */
export async function apiRequest(path, options = {}) {
  const { headers: customHeaders, body, ...rest } = options;

  const headers = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...customHeaders,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.errors = data?.errors;
    throw error;
  }

  return data;
}
