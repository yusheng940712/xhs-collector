import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
});

// 响应拦截
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const msg = error.response?.data?.message || error.message || '网络错误';
    return Promise.reject({ message: msg, status: error.response?.status });
  }
);

// Auth
export const authAPI = {
  login: (cookie) => api.post('/auth/login', { cookie }),
  status: () => api.get('/auth/status'),
  logout: () => api.delete('/auth/logout'),
  getQrCode: () => api.get('/auth/qrcode'),
  getQrStatus: (token) => api.get('/auth/qrcode/status', { params: { token } }),
  simulateScan: (token) => api.post('/auth/qrcode/scan', { token })
};

// Collect
export const collectAPI = {
  search: (keyword, filters) => api.post('/collect/search', { keyword, filters }),
  tasks: (page = 1, pageSize = 20) => api.get('/collect/tasks', { params: { page, pageSize } })
};

// Notes
export const notesAPI = {
  list: (params) => api.get('/notes', { params }),
  detail: (id) => api.get(`/notes/${id}`),
  delete: (id) => api.delete(`/notes/${id}`)
};

// Rewrite
export const rewriteAPI = {
  rewrite: (noteId, style) => api.post('/rewrite', { noteId, style }),
  history: (page = 1) => api.get('/rewrite', { params: { page } })
};

// Analysis
export const analysisAPI = {
  hot: () => api.get('/analysis/hot')
};

// Export
export const exportAPI = {
  excel: (params) => `/api/export/excel?${new URLSearchParams(params).toString()}`,
  csv: (params) => `/api/export/csv?${new URLSearchParams(params).toString()}`
};

// Schedule
export const scheduleAPI = {
  list: () => api.get('/schedule'),
  create: (data) => api.post('/schedule', data),
  update: (id, data) => api.put(`/schedule/${id}`, data),
  delete: (id) => api.delete(`/schedule/${id}`)
};

// Dashboard
export const dashboardAPI = {
  stats: () => api.get('/dashboard/stats')
};

// Settings
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data)
};

export default api;
