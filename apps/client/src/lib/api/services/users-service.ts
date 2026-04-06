import { apiRequest } from '../client';
import type { PaginatedResponse, UserSummary } from '../types';

interface CreateUserDto {
  email: string;
  first_name: string;
  last_name: string;
  role_id: string;
  password: string;
  area_id?: string;
}

interface UpdateUserDto {
  email?: string;
  first_name?: string;
  last_name?: string;
  role_id?: string;
  area_id?: string;
}

export const usersService = {
  getAll(page = 1, limit = 100) {
    return apiRequest<PaginatedResponse<UserSummary>>('/users', {
      query: { page, limit },
    });
  },

  getById(id: string) {
    return apiRequest<UserSummary>(`/users/${id}`);
  },

  create(data: CreateUserDto) {
    return apiRequest<UserSummary>('/users', {
      method: 'POST',
      body: data,
    });
  },

  update(id: string, data: UpdateUserDto) {
    return apiRequest<UserSummary>(`/users/${id}`, {
      method: 'PATCH',
      body: data,
    });
  },

  remove(id: string) {
    return apiRequest<{ success: boolean }>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};
