import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../config/api';

interface Campaign {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  manufacturer_id: string;
  status?: string;
  reach?: number;
  gear_count?: number;
}

export const useCampaignsData = (manufacturerId: string) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalCampaigns, setTotalCampaigns] = useState(0);
  const [activeCampaigns, setActiveCampaigns] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    campaign_type: '',
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    discount_percentage: undefined,
    free_duration_hours: undefined,
  });

  const fetchCampaigns = useCallback(async () => {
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

      const response = await fetch(`${API_BASE_URL}/manufacturer/portal/campaigns/${manufacturerId}?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch campaigns');
      }
      const data = await response.json();
      setCampaigns(data);

      // Fetch counts in parallel (the backend returns plain numbers)
      const [totalRes, activeRes] = await Promise.all([
        fetch(`${API_BASE_URL}/manufacturer/portal/campaigns/${manufacturerId}/count`),
        fetch(`${API_BASE_URL}/manufacturer/portal/campaigns/${manufacturerId}/active-count`),
      ]);

      if (totalRes.ok) {
        const totalData = await totalRes.json();
        setTotalCampaigns(typeof totalData === 'number' ? totalData : totalData?.count ?? 0);
      }
      if (activeRes.ok) {
        const activeData = await activeRes.json();
        setActiveCampaigns(typeof activeData === 'number' ? activeData : activeData?.count ?? 0);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [manufacturerId, page, limit, filters]);

  useEffect(() => {
    if (manufacturerId) {
      fetchCampaigns();
    }
  }, [manufacturerId, page, filters, fetchCampaigns]);

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  return {
    campaigns,
    loading,
    error,
    filters,
    totalCampaigns,
    activeCampaigns,
    handleFiltersChange,
    setPage,
    refresh: fetchCampaigns,
  };
};
