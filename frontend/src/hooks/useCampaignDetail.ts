import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';

interface Campaign {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  status?: string;
  description?: string;
  manufacturer_id: string;
}

interface Gear {
  id: string;
  name: string;
  image_url?: string;
}

export const useCampaignDetail = (manufacturerId: string, campaignId: string) => {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [mappedGear, setMappedGear] = useState<Gear[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allGears, setAllGears] = useState<Gear[]>([]);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        // Fetch campaign details
        const campaignRes = await fetch(`${API_BASE_URL}/manufacturer/portal/campaigns/${manufacturerId}/${campaignId}`);
        if (!campaignRes.ok) throw new Error('Failed to fetch campaign details');
        const campaignData = await campaignRes.json();
        setCampaign(campaignData);

        // Fetch mapped gear
        const gearRes = await fetch(`${API_BASE_URL}/campaigns/${manufacturerId}/${campaignId}/gear`);
        if (!gearRes.ok) throw new Error('Failed to fetch mapped gear');
        const gearData = await gearRes.json();
        setMappedGear(gearData);

        // Fetch all gears for the "Add Gear" modal
        const allGearsRes = await fetch(`${API_BASE_URL}/gear`);
        if (!allGearsRes.ok) throw new Error('Failed to fetch all gears');
        const allGearsData = await allGearsRes.json();
        setAllGears(allGearsData);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (manufacturerId && campaignId) {
      fetchDetail();
    }
  }, [manufacturerId, campaignId]);

  const addGear = async (gearId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/campaigns/${manufacturerId}/${campaignId}/gear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gear_id: gearId }),
      });

      if (!response.ok) throw new Error('Failed to add gear');
      
      // Refresh mapped gear
      const gearRes = await fetch(`${API_BASE_URL}/campaigns/${manufacturerId}/${campaignId}/gear`);
      const gearData = await gearRes.json();
      setMappedGear(gearData);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add gear');
    }
  };

  const removeGear = async (gearId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/campaigns/${manufacturerId}/${campaignId}/gear/${gearId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to remove gear');

      // Refresh mapped gear
      const gearRes = await fetch(`${API_BASE_URL}/campaigns/${manufacturerId}/${campaignId}/gear`);
      const gearData = await gearRes.json();
      setMappedGear(gearData);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove gear');
    }
  };

  return { campaign, mappedGear, allGears, loading, error, addGear, removeGear };
};
