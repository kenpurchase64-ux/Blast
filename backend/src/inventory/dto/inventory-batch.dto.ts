export class InventoryBatchDto {
  batch_name: string;
  manufacturer_id: string;
  total_items: number;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
}
