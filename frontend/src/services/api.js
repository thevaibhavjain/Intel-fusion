import axios from 'axios';

const API_BASE = '/api';

export const intelligenceAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.append(key, val);
    });
    return axios.get(`${API_BASE}/intelligence?${params.toString()}`);
  },
  getById: (id) => axios.get(`${API_BASE}/intelligence/${id}`),
  create: (data) => axios.post(`${API_BASE}/intelligence`, data),
  bulkCreate: (data) => axios.post(`${API_BASE}/intelligence/bulk`, data),
  update: (id, data) => axios.put(`${API_BASE}/intelligence/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE}/intelligence/${id}`),
  getStats: () => axios.get(`${API_BASE}/intelligence/stats/summary`),
};

export const uploadAPI = {
  uploadImage: (formData) => axios.post(`${API_BASE}/upload/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadCSV: (formData) => axios.post(`${API_BASE}/upload/csv`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadJSON: (formData) => axios.post(`${API_BASE}/upload/json`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadExcel: (formData) => axios.post(`${API_BASE}/upload/excel`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};
