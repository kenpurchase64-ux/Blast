import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../config/api';

interface Gear {
  id: string;
  name: string;
  description: string;
  category: string;
  location: { lat: number; lng: number };
  provider_type: string;
  is_available: boolean;
  listing_type: string;
  condition: string;
  image_url: string;
  campaign_info?: {
    id: string;
    name: string;
    discount_percentage: number;
    free_duration_hours: number;
  };
  is_campaign_item: boolean;
  display_price: number;
  price_breakdown: any;
}

export const useMarketplaceData = () => {
  const [gear, setGear] = useState<Gear[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    providerType: '',
    listingType: '',
    sortBy: 'created_at',
  });

  const fetchMarketplaceGear = useCallback(async () => {
    try {
      setLoading(true);
      const offset = (page - 1) * limit;

      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '' && v !== undefined && v !== null)
        ),
      });

      const response = await fetch(`${API_BASE_URL}/marketplace/discovery?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch marketplace gear');
      }
      const data = await response.json();
      setGear(data);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [page, limit, filters]);

  useEffect(() => {
    fetchMarketplaceGear();
  }, [fetchMarketplaceGear]);

  // Fetch the filtered total count whenever filters change (not on paging).
  const fetchTotal = useCallback(async () => {
    try {
      const countParams = new URLSearchParams(
        Object.entries(filters).filter(
          ([key, v]) => key !== 'sortBy' && v !== '' && v !== undefined && v !== null,
        ) as [string, string][],
      );
      const res = await fetch(`${API_BASE_URL}/marketplace/count?${countParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTotal(data?.total ?? 0);
      }
    } catch {
      // Non-critical: the list still works without the count.
    }
  }, [filters]);

  useEffect(() => {
    fetchTotal();
  }, [fetchTotal]);

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  return {
    gear,
    total,
    loading,
    error,
    filters,
    page,
    limit,
    setPage,
    handleFiltersChange,
    refresh: fetchMarketplaceGear,
  };
};
