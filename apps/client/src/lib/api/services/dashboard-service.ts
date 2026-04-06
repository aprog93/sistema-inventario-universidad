import { apiRequest } from '../client';
import type { DashboardSummary } from '../types';

export const dashboardService = {
  getSummary() {
    return apiRequest<DashboardSummary>('/dashboard');
  },
};
