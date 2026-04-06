import { apiRequest } from '../client';
import type { MaintenanceRequest } from '../types';

export interface CreateMaintenancePayload {
  equipment_id: string;
  requested_by: string;
  type: 'PREVENTIVE' | 'CORRECTIVE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

export const maintenanceService = {
  getAll(filters?: {
    status?: string;
    assignedTo?: string;
    areaId?: string;
    requestedBy?: string;
  }) {
    return apiRequest<MaintenanceRequest[]>('/maintenance', {
      query: {
        status: filters?.status,
        assignedTo: filters?.assignedTo,
        areaId: filters?.areaId,
        requestedBy: filters?.requestedBy,
      },
    });
  },

  create(payload: CreateMaintenancePayload) {
    return apiRequest<MaintenanceRequest>('/maintenance', {
      method: 'POST',
      body: payload,
    });
  },

  approve(id: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/approve`, { method: 'PATCH' });
  },

  assign(id: string, assigned_to: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/assign`, {
      method: 'PATCH',
      body: { assigned_to },
    });
  },

  start(id: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/start`, { method: 'PATCH' });
  },

  complete(id: string, description: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/complete`, {
      method: 'PATCH',
      body: { description },
    });
  },

  reject(id: string, reason: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/reject`, {
      method: 'PATCH',
      body: { reason },
    });
  },

  cancel(id: string) {
    return apiRequest<MaintenanceRequest>(`/maintenance/${id}/cancel`, { method: 'PATCH' });
  },
};
