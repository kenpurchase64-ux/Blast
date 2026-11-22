import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';

interface FleetItem {
  id: string;
  name: string;
  model: string;
  condition: 'new' | 'used' | 'well_used';
  status: 'available' | 'rented' | 'maintenance' | 'inactive';
  maintenanceDue?: string;
}

interface FleetOverview {
  total_count: number;
  active_rentals_count: number;
  maintenance_count: number;
  recent_batches: any[];
}

export const useFleetData = (manufacturerId: string) => {
  const [items, setItems] = useState<FleetItem[]>([]);
  const [overview, setOverview] = useState<FleetOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFleetData = async () => {
      try {
        setLoading(true);

        // Fetch overview
        const overviewResponse = await fetch(`${API_BASE_URL}/manufacturer/portal/fleet-overview/${manufacturerId}`);
        if (!overviewResponse.ok) {
          throw new Error('Failed to fetch fleet overview');
        }
        const overviewData = await overviewResponse.json();
        setOverview(overviewData);

        // Fetch inventory
        const inventoryResponse = await fetch(`${API_BASE_URL}/manufacturer/portal/inventory/${manufacturerId}`);
        if (!inventoryResponse.ok) {
          throw new Error('Failed to fetch inventory');
        }
        const inventoryData = await inventoryResponse.json();
        setItems(inventoryData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (manufacturerId) {
      fetchFleetData();
    }
  }, [manufacturerId]);

  return { items, overview, loading, error };
};
