const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const method = options.method || 'GET';

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Invalid JSON response from server.',
  }));

  const meta = {
    method,
    url,
    status: response.status,
    timestamp: new Date().toLocaleTimeString(),
    payload,
  };

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed with status ${response.status}`);
    error.meta = meta;
    throw error;
  }

  return { data: payload, meta };
}

export function checkHealth() {
  return request('/health', { method: 'GET' });
}

export function fetchEmployees({ search = '', department = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (department && department !== 'All') params.set('department', department);
  const queryString = params.toString() ? `?${params.toString()}` : '';
  return request(`/employees${queryString}`, { method: 'GET' });
}

export function fetchEmployeeById(id) {
  return request(`/employees/${encodeURIComponent(id)}`, { method: 'GET' });
}

export function createEmployee(employeeData) {
  return request('/employees', {
    method: 'POST',
    body: JSON.stringify(employeeData),
  });
}

export function updateEmployee(id, employeeData) {
  return request(`/employees/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(employeeData),
  });
}

export function deleteEmployee(id) {
  return request(`/employees/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
