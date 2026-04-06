import { apiRequest } from '../client';
import type { EquipmentAssignment } from '../types';

export interface TransferEquipmentPayload {
  to_area_id: string;
  reason: string;
  performed_by: string;
}

export const assignmentsService = {
  getAll(equipmentId?: string) {
    return apiRequest<EquipmentAssignment[]>('/assignments', {
      query: { equipmentId },
    });
  },

  transfer(equipmentId: string, payload: TransferEquipmentPayload) {
    return apiRequest(`/equipment/${equipmentId}/transfer`, {
      method: 'POST',
      body: payload,
    });
  },
};
