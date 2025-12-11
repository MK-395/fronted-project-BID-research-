const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const headers = options.headers || {};
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const err = new Error(data?.message || res.statusText || 'Request failed');
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

export async function register(name, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function login(email, password, role = null) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, role }),
  });
}

export async function getMe() {
  return request('/api/auth/me');
}

export async function createResearch(data) {
  return request('/api/research', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getResearchById(id) {
  return request(`/api/research/${id}`);
}

export async function listResearch(mine = false) {
  const path = mine ? `/api/research?mine=true` : '/api/research';
  return request(path);
}

export async function createAuthor(name, email, password) {
  return request('/api/auth/create-author', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function deleteResearch(id) {
  return request(`/api/research/${id}`, {
    method: 'DELETE',
  });
}

// === DATASET ENDPOINTS ===
export async function createDataset(title, description, tags, csvData, filename) {
  return request('/api/datasets', {
    method: 'POST',
    body: JSON.stringify({ title, description, tags, csvData, filename }),
  });
}

export async function listDatasets() {
  return request('/api/datasets');
}

export async function getDataset(id) {
  return request(`/api/datasets/${id}`);
}

export async function updateDataset(id, title, description, tags) {
  return request(`/api/datasets/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title, description, tags }),
  });
}

export async function deleteDataset(id) {
  return request(`/api/datasets/${id}`, {
    method: 'DELETE',
  });
}

// === GRAPH CONFIG ENDPOINTS ===
export async function createGraphConfig(datasetId, title, description, type, xField, yField, options) {
  return request('/api/graphs', {
    method: 'POST',
    body: JSON.stringify({ datasetId, title, description, type, xField, yField, options }),
  });
}

export async function listGraphConfigs(datasetId = null) {
  const path = datasetId ? `/api/graphs?datasetId=${datasetId}` : '/api/graphs';
  return request(path);
}

export async function getGraphConfig(id) {
  return request(`/api/graphs/${id}`);
}

export async function updateGraphConfig(id, updates) {
  return request(`/api/graphs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteGraphConfig(id) {
  return request(`/api/graphs/${id}`, {
    method: 'DELETE',
  });
}

export async function attachGraphToContent(graphId, contentId) {
  return request(`/api/graphs/${graphId}/attach/${contentId}`, {
    method: 'POST',
  });
}

export async function detachGraphFromContent(graphId, contentId) {
  return request(`/api/graphs/${graphId}/detach/${contentId}`, {
    method: 'DELETE',
  });
}

// === RESEARCH CONTENT ENDPOINTS ===
export async function createResearchContent(title, body, summary, tags, relatedDatasetIds, relatedGraphIds, rawJson) {
  return request('/api/research-content', {
    method: 'POST',
    body: JSON.stringify({ title, body, summary, tags, relatedDatasetIds, relatedGraphIds, rawJson }),
  });
}

export async function listResearchContent(category = null) {
  const path = category ? `/api/research-content?category=${category}` : '/api/research-content';
  return request(path);
}

export async function getResearchContent(id) {
  return request(`/api/research-content/${id}`);
}

export async function updateResearchContent(id, updates) {
  return request(`/api/research-content/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteResearchContent(id) {
  return request(`/api/research-content/${id}`, {
    method: 'DELETE',
  });
}

// === CHANGELOG ENDPOINTS ===
export async function listChangeLogs(authorId = null, startDate = null, endDate = null, actionType = null, targetType = null, page = 1, limit = 20) {
  const params = new URLSearchParams();
  if (authorId) params.append('authorId', authorId);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (actionType) params.append('actionType', actionType);
  if (targetType) params.append('targetType', targetType);
  params.append('page', page);
  params.append('limit', limit);
  return request(`/api/changelogs?${params.toString()}`);
}

export async function getAuthorChangeLogs(authorId, page = 1, limit = 20) {
  return request(`/api/changelogs/author/${authorId}?page=${page}&limit=${limit}`);
}

export async function listAuthorActivityLogs(authorId = null, startDate = null, endDate = null, action = null, page = 1, limit = 50) {
  const params = new URLSearchParams();
  if (authorId) params.append('authorId', authorId);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (action) params.append('action', action);
  params.append('page', page);
  params.append('limit', limit);
  return request(`/api/changelog/activity?${params.toString()}`);
}

// === ADMIN AUTHOR MANAGEMENT ===
export async function listAuthors() {
  return request('/api/auth/authors');
}

export async function updateAuthorStatus(authorId, status) {
  return request(`/api/auth/authors/${authorId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

export async function resetAuthorPassword(authorId, password) {
  return request(`/api/auth/authors/${authorId}/password`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });
}

export default {
  register,
  login,
  getMe,
  createResearch,
  getResearchById,
  listResearch,
  createAuthor,
  deleteResearch,
  createDataset,
  listDatasets,
  getDataset,
  updateDataset,
  deleteDataset,
  createGraphConfig,
  listGraphConfigs,
  getGraphConfig,
  updateGraphConfig,
  deleteGraphConfig,
  attachGraphToContent,
  detachGraphFromContent,
  createResearchContent,
  listResearchContent,
  getResearchContent,
  updateResearchContent,
  deleteResearchContent,
  listChangeLogs,
  getAuthorChangeLogs,
  listAuthorActivityLogs,
  listAuthors,
  updateAuthorStatus,
  resetAuthorPassword,
};
