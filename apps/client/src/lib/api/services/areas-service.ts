import { apiRequest } from '../client';
import type { Area } from '../types';

export interface CreateAreaPayload {
  name: string;
  code: string;
  description?: string;
  type: 'DEPARTMENT' | 'LAB';
  parent_id?: string;
  responsible_user_id?: string;
}

export interface UpdateAreaPayload {
  name?: string;
  code?: string;
  description?: string;
  type?: 'DEPARTMENT' | 'LAB';
  parent_id?: string | null;
  responsible_user_id?: string | null;
}

export const areasService = {
  getAll(search?: string, type?: 'DEPARTMENT' | 'LAB') {
    return apiRequest<Area[]>('/areas', { query: { search, type } });
  },

  getById(id: string) {
    return apiRequest<Area>(`/areas/${id}`);
  },

  create(payload: CreateAreaPayload) {
    return apiRequest<Area>('/areas', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: UpdateAreaPayload) {
    return apiRequest<Area>(`/areas/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string) {
    return apiRequest<Area>(`/areas/${id}`, {
      method: 'DELETE',
    });
  },
};
