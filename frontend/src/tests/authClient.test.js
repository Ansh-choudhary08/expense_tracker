import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, setUnauthorizedHandler } from '../api/client.js';

function mockJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: () => 'application/json',
    },
    json: async () => body,
  };
}

describe('apiRequest 401 unauthorized handling', () => {
  afterEach(() => {
    setUnauthorizedHandler(null);
    vi.unstubAllGlobals();
  });

  it('invokes unauthorizedHandler when a protected endpoint returns 401', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockJsonResponse({ error: 'Authentication required.' }, 401))
    );

    await expect(apiRequest('/api/auth/me')).rejects.toThrow('Authentication required.');
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not invoke unauthorizedHandler when skipAuthHandler is true', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockJsonResponse({ error: 'Invalid email or password.' }, 401))
    );

    await expect(
      apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: 'a@b.com', password: 'wrong' },
        skipAuthHandler: true,
      })
    ).rejects.toThrow('Invalid email or password.');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
