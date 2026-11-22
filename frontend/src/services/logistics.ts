import { apiFetch } from '../config/api';

export const logisticsService = {
  async getPendingRequests(transportType?: string) {
    const params = new URLSearchParams();
    if (transportType) params.append('transportType', transportType);

    return apiFetch(`/logistics/pending?${params.toString()}`);
  },

  async getDelivery(deliveryId: string) {
    return apiFetch(`/logistics/requests/${deliveryId}`);
  },

  async acceptDelivery(deliveryId: string, partnerId: string) {
    return apiFetch('/logistics/accept', {
      method: 'POST',
      body: JSON.stringify({ delivery_id: deliveryId, partner_id: partnerId }),
    });
  },

  async updateDeliveryStatus(deliveryId: string, status: string) {
    return apiFetch('/logistics/status', {
      method: 'PATCH',
      body: JSON.stringify({ delivery_id: deliveryId, status }),
    });
  },

  async updateLocation(deliveryId: string, latitude: number, longitude: number) {
    return apiFetch(`/logistics/requests/${deliveryId}/location`, {
      method: 'PATCH',
      body: JSON.stringify({ latitude, longitude }),
    });
  },

  async completeDelivery(deliveryId: string, finalCost: number) {
    return apiFetch(`/logistics/requests/${deliveryId}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ final_cost: finalCost }),
    });
  }
};

