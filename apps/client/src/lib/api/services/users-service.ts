import { apiRequest } from '../client';
import type { PaginatedResponse, UserSummary } from '../types';

export const usersService = {
  getAll(page = 1, limit = 100) {
    return apiRequest<PaginatedResponse<UserSummary>>('/users', {
      query: { page, limit },
    });
  },
};
