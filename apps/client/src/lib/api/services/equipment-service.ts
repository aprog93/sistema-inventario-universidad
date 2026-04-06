import { apiRequest } from '../client';
import type { Equipment, EquipmentFilters, PaginatedResponse } from '../types';

export interface CreateEquipmentPayload {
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

export interface UpdateEquipmentPayload {
  name?: string;
  description?: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_cost?: number;
  category_id?: string;
  area_id?: string;
  location_id?: string;
}

export const equipmentService = {
  getAll(filters: EquipmentFilters = {}) {
    return apiRequest<PaginatedResponse<Equipment>>('/equipment', {
      query: {
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
        areaId: filters.areaId,
        status: filters.status,
        categoryId: filters.categoryId,
      },
    });
  },

  getById(id: string) {
    return apiRequest<Equipment>(`/equipment/${id}`);
  },

  create(payload: CreateEquipmentPayload) {
    return apiRequest<Equipment>('/equipment', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: UpdateEquipmentPayload) {
    return apiRequest<Equipment>(`/equipment/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  changeStatus(id: string, status: Equipment['status'], reason: string) {
    return apiRequest<Equipment>(`/equipment/${id}/status`, {
      method: 'PATCH',
      body: { status, reason },
    });
  },

  decommission(id: string, reason: string) {
    return apiRequest<Equipment>(`/equipment/${id}`, {
      method: 'DELETE',
      body: { reason },
    });
  },

  getMovements(id: string) {
    return apiRequest<unknown[]>(`/equipment/${id}/movements`);
  },
};
