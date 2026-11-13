const API_BASE = '/api';

function getAuthHeader() {
  const token = localStorage.getItem('pathlab_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
    }
    return data;
  } catch (err) {
    console.error(`[API Error ${url}]:`, err.message);
    throw err;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getProfile: () => request('/auth/profile'),

  // Reports
  submitReport: (reportData) => request('/reports/submit', { method: 'POST', body: JSON.stringify(reportData) }),
  getAllReports: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/reports${qs ? `?${qs}` : ''}`);
  },
  getReportById: (id) => request(`/reports/${id}`),
  updateReportStatus: (id, payload) => request(`/reports/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Handlers
  getHandlers: () => request('/handlers'),
  getHandlerById: (id) => request(`/handlers/${id}`),
  updateAvailability: (id, status) => request(`/handlers/${id}/availability`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updateCapacity: (id, maxCapacity) => request(`/handlers/${id}/capacity`, { method: 'PATCH', body: JSON.stringify({ maxCapacity }) }),
  getHandlerDashboard: (id) => request(`/handlers/${id}/dashboard`),

  // Routing
  getRoutingRules: () => request('/routing/rules'),
  createRoutingRule: (rule) => request('/routing/rules', { method: 'POST', body: JSON.stringify(rule) }),
  updateRoutingRule: (id, updates) => request(`/routing/rules/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  deleteRoutingRule: (id) => request(`/routing/rules/${id}`, { method: 'DELETE' }),
  getWaitingQueue: () => request('/routing/waiting-queue'),
  getEscalations: () => request('/routing/escalations'),
  reassignWaitingQueue: () => request('/routing/reassign-queue', { method: 'POST' }),

  // Simulations
  simulateDFA: (identifier) => request('/simulation/dfa', { method: 'POST', body: JSON.stringify({ identifier }) }),
  simulateRegex: (identifier) => request('/simulation/regex', { method: 'POST', body: JSON.stringify({ identifier }) }),
  simulateVerification: (identifier) => request('/simulation/verify', { method: 'POST', body: JSON.stringify({ identifier }) }),
  simulateClassification: (params) => request('/simulation/classify', { method: 'POST', body: JSON.stringify(params) }),
  simulateDispatch: (params) => request('/simulation/dispatch', { method: 'POST', body: JSON.stringify(params) }),

  // Analytics
  getAnalytics: (filters = {}) => {
    const qs = new URLSearchParams(filters).toString();
    return request(`/analytics${qs ? `?${qs}` : ''}`);
  },

  // Academic Tests
  runTestSuite: () => request('/tests/run', { method: 'POST' })
};

