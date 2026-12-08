import apiClient from './apiClient';

export const complaintService = {
  async create(payload, files = []) {
    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    files.forEach((f) => formData.append('files', f));
    const { data } = await apiClient.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getMy(page = 0, size = 10) {
    const { data } = await apiClient.get('/complaints/my', { params: { page, size } });
    return data;
  },
  async getCommunity(districtId, page = 0, size = 10) {
    const { data } = await apiClient.get('/complaints/community', { params: { districtId: districtId || undefined, page, size } });
    return data;
  },
  async getById(id) {
    const { data } = await apiClient.get(`/complaints/${id}`);
    return data;
  },
  async track(complaintNumber) {
    const { data } = await apiClient.get(`/complaints/track/${encodeURIComponent(complaintNumber)}`);
    return data;
  },
  async support(id) {
    const { data } = await apiClient.post(`/complaints/${id}/support`);
    return data;
  },
  async confirm(id) {
    const { data } = await apiClient.post(`/complaints/${id}/confirm`);
    return data;
  },
  async reopen(id, remarks) {
    const { data } = await apiClient.post(`/complaints/${id}/reopen`, { remarks });
    return data;
  },
  async submitFeedback(id, rating, comments) {
    const { data } = await apiClient.post(`/complaints/${id}/feedback`, { rating, comments });
    return data;
  },
  async getCitizenDashboard() {
    const { data } = await apiClient.get('/citizen/dashboard');
    return data;
  },
};
