import { apiRequest } from '../client';
import type { EquipmentLoan } from '../types';

export interface CreateLoanPayload {
  equipment_id: string;
  created_by: string;
  borrower_name: string;
  borrower_id?: string;
  borrower_email?: string;
  start_date: string;
  expected_return_date: string;
  notes?: string;
}

export const loansService = {
  getAll(status?: string) {
    return apiRequest<EquipmentLoan[]>('/loans', { query: { status } });
  },

  getActive() {
    return apiRequest<EquipmentLoan[]>('/loans/active');
  },

  getOverdue() {
    return apiRequest<EquipmentLoan[]>('/loans/overdue');
  },

  create(payload: CreateLoanPayload) {
    return apiRequest<EquipmentLoan>('/loans', {
      method: 'POST',
      body: payload,
    });
  },

  returnLoan(id: string, actual_return_date?: string) {
    return apiRequest<void>(`/loans/${id}/return`, {
      method: 'POST',
      body: actual_return_date ? { actual_return_date } : undefined,
    });
  },

  extend(id: string, new_date: string) {
    return apiRequest<EquipmentLoan>(`/loans/${id}/extend`, {
      method: 'POST',
      body: { new_date },
    });
  },
};
