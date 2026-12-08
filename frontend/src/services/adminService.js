import apiClient from './apiClient';

export const adminService = {
  async getDashboard() {
    const { data } = await apiClient.get('/admin/dashboard');
    return data;
  },
  async getDistrictReports() {
    const { data } = await apiClient.get('/admin/reports/districts');
    return data;
  },
  async getAllComplaints(page = 0, size = 15) {
    const { data } = await apiClient.get('/admin/complaints', { params: { page, size } });
    return data;
  },
  async getOfficers() {
    const { data } = await apiClient.get('/admin/officers');
    return data;
  },
  async assignComplaint(complaintId, officerId, notes) {
    const { data } = await apiClient.post('/admin/assignments', { complaintId, officerId, notes });
    return data;
  },
  async getUsers(role) {
    const { data } = await apiClient.get('/admin/users', { params: { role: role || undefined } });
    return data;
  },
  async createAdmin(payload) {
    const { data } = await apiClient.post('/admin/admins', payload);
    return data;
  },
  async createOfficer(payload) {
    const { data } = await apiClient.post('/admin/officers', payload);
    return data;
  },
  async toggleUserStatus(id, active) {
    const { data } = await apiClient.patch(`/admin/users/${id}/status`, null, { params: { active } });
    return data;
  },
};
