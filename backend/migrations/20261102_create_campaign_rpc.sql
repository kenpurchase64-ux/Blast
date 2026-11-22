CREATE OR REPLACE FUNCTION create_campaign_with_mappings(campaign_data JSONB, gear_ids UUID[])
RETURNS JSONB AS $$
DECLARE
  new_campaign_id UUID;
BEGIN
  INSERT INTO campaigns (manufacturer_id, name, description, start_date, end_date, campaign_type, is_active, discount_percentage, free_duration_hours, status)
  VALUES (
    (campaign_data->>'manufacturer_id')::UUID,
    campaign_data->>'name',
    campaign_data->>'description',
    (campaign_data->>'start_date')::TIMESTAMPTZ,
    (campaign_data->>'end_date')::TIMESTAMPTZ,
    campaign_data->>'campaign_type',
    (campaign_data->>'is_active')::BOOLEAN,
    (campaign_data->>'discount_percentage')::NUMERIC,
    (campaign_data->>'free_duration_hours')::NUMERIC,
    campaign_data->>'status'
  )
  RETURNING id INTO new_campaign_id;

  IF gear_ids IS NOT NULL AND array_length(gear_ids, 1) > 0 THEN
    INSERT INTO campaign_gear_mapping (campaign_id, gear_id)
    SELECT new_campaign_id, unnest(gear_ids);
  END IF;

  RETURN (SELECT to_jsonb(c) FROM campaigns c WHERE c.id = new_campaign_id);
END;
$$ LANGUAGE plpgsql;