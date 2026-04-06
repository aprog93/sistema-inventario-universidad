export interface Equipment {
  id: string;
  inventory_number: string;
  name: string;
  description?: string | null;
  serial_number?: string | null;
  purchase_date?: Date | null;
  purchase_cost?: number | null;
  category_id: string;
  area_id?: string | null;
  location_id?: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateEquipmentDto {
  inventory_number: string;
  name: string;
  description?: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_cost?: number;
  category_id: string;
  area_id: string;
  location_id?: string;
}

export interface UpdateEquipmentDto {
  inventory_number?: string;
  name?: string;
  description?: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_cost?: number;
  category_id?: string;
  area_id?: string;
  location_id?: string;
}

export interface ChangeEquipmentStatusDto {
  status: string;
  reason: string;
}

export interface EquipmentFilters {
  page?: number;
  limit?: number;
  search?: string;
  areaId?: string;
  status?: string;
  categoryId?: string;
  locationId?: string;
}
