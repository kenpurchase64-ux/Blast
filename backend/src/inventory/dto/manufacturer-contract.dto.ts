export class ManufacturerContractDto {
  contract_type: string;
  description: string;
  start_date: string;
  end_date: string;
  status: 'active' | 'expired' | 'pending' | 'terminated';
  terms: string;
  manufacturer_id: string;
}