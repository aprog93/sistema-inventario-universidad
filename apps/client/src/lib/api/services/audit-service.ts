import { apiRequest } from '../client';
import type { AuditLog } from '../types';

interface AuditResponse {
  data: AuditLog[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export const auditService = {
  getAll(filters?: {
    userId?: string;
    entityType?: string;
    action?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }) {
    return apiRequest<AuditResponse>('/audit', {
      query: filters,
    });
  },
};
