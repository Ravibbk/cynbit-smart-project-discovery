export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', fieldErrors = null } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function parseJsonResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: payload?.code || 'REQUEST_FAILED',
        fieldErrors: payload?.fieldErrors || null,
      }
    );
  }

  return payload;
}

export async function submitDiscoveryRequest(payload) {
  const response = await fetch('/api/discovery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(response);
}

export async function adminLogin(password) {
  const response = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonResponse(response);
}

export async function fetchAdminRequests(token, { search = '', status = 'all', page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await fetch(`/api/admin/requests?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse(response);
}

export async function updateRequestStatus(token, id, status) {
  const response = await fetch(`/api/admin/requests/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  return parseJsonResponse(response);
}

export async function downloadAdminCsv(token, { search = '', status = 'all' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);

  const response = await fetch(`/api/admin/requests/export?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return parseJsonResponse(response);
  }

  return response.blob();
}
