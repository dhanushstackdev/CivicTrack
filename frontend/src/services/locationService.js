import apiClient from './apiClient';

export const locationService = {
  async getDistricts() {
    const { data } = await apiClient.get('/locations/districts');
    return data;
  },
  async getTowns(districtId) {
    const { data } = await apiClient.get('/locations/towns', { params: { districtId } });
    return data;
  },
  async getWards(townId) {
    const { data } = await apiClient.get('/locations/wards', { params: { townId } });
    return data;
  },
  async getCategories() {
    const { data } = await apiClient.get('/categories');
    return data;
  },
  async getDepartments() {
    const { data } = await apiClient.get('/departments');
    return data;
  },
};
