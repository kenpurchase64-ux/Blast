import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the Supabase JWT (when signed in) to every manufacturer-portal call.
apiClient.interceptors.request.use((config) => {
  const auth = getAuthHeaders();
  if (auth.Authorization) {
    const headers: any = config.headers;
    if (typeof headers?.set === 'function') {
      headers.set('Authorization', auth.Authorization);
    } else {
      headers.Authorization = auth.Authorization;
    }
  }
  return config;
});

export const manufacturerService = {
  async getFleetOverview(manufacturerId: string) {
    const response = await apiClient.get(`/manufacturer/portal/fleet-overview/${manufacturerId}`);
    return response.data;
  },

  async getInventory(manufacturerId: string) {
    const response = await apiClient.get(`/manufacturer/portal/inventory/${manufacturerId}`);
    return response.data;
  },

  async createContract(data: any) {
    const response = await apiClient.post('/inventory/contracts', data);
    return response.data;
  },

  async createBatch(data: any) {
    const response = await apiClient.post('/inventory/batches', data);
    return response.data;
  },

  async bulkUploadGear(batchName: string, items: any[], manufacturerId: string) {
    // Matches the backend's BulkUploadDto (POST /inventory/batches/upload)
    const response = await apiClient.post('/inventory/batches/upload', {
      batch_name: batchName,
      items,
      manufacturer_id: manufacturerId,
    });
    return response.data;
  },

  async addFleetUnit(manufacturerId: string, data: any) {
    const response = await apiClient.post(`/manufacturer/portal/fleet-unit/${manufacturerId}`, data);
    return response.data;
  },

  async createCampaign(manufacturerId: string, data: any) {
    const response = await apiClient.post(`/manufacturer/portal/campaign/${manufacturerId}`, data);
    return response.data;
  },
};

