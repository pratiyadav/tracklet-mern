const BASE_URL = '/api/applications';

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API and MongoDB are running.');
  }

  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || `Request failed (${response.status}).`);
    error.details = result.details || {};
    throw error;
  }
  return result;
}

export const api = {
  list: async () => (await request(BASE_URL)).applications,
  create: async (data) =>
    (await request(BASE_URL, { method: 'POST', body: JSON.stringify(data) })).application,
  update: async (id, data) =>
    (await request(`${BASE_URL}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }))
      .application,
  remove: async (id) => request(`${BASE_URL}/${id}`, { method: 'DELETE' }),
};
