import apiClient from './apiClient';

export const officerService = {
  async getDashboard() {
    const { data } = await apiClient.get('/officer/dashboard');
    return data;
  },
  async getAssigned(filters = {}) {
    const { data } = await apiClient.get('/officer/complaints', { params: filters });
    return data;
  },
  async updateStatus(id, status, remarks) {
    const { data } = await apiClient.patch(`/complaints/${id}/status`, { status, remarks });
    return data;
  },
  async uploadMedia(id, stage, file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post(`/officer/complaints/${id}/media`, formData, {
      params: { stage },
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
